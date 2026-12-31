
"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  TrendingUp,
  TrendingDown,
  Minus,
  Target,
  Dumbbell,
  CalendarDays,
  ChartLine,
} from "lucide-react";

type WorkoutSet = {
  plannedWeight: number | null;
  actualWeight: string;
  targetReps: string;
  actualReps: string;
  completed: boolean;
};

type WorkoutExercise = {
  exerciseId: string;
  name: string;
  sets: WorkoutSet[];
};

type WorkoutLog = {
  id: string;
  date: string;
  dayName: string;
  exercises: WorkoutExercise[];
};

type Session = {
  logId: string;
  date: string;
  dayName: string;
  exercise: WorkoutExercise;
};

const LOG_KEY = "apex-workout-logs-v1";

function formatDate(value: string) {
  if (!value) return "Unbekannt";
  const [year, month, day] = value.split("-");
  return `${day}.${month}.${year}`;
}

function formatWeight(value: number | null) {
  if (value === null) return "Nicht eingetragen";
  if (value < 0) return `${Math.abs(value)} kg Unterstützung`;
  return `${value} kg`;
}

function getTarget(set: WorkoutSet) {
  const value = Number(set.targetReps);
  return set.targetReps !== "" &&
    Number.isFinite(value) &&
    value >= 0
    ? value
    : null;
}

function getActual(set: WorkoutSet) {
  const value = Number(set.actualReps);
  return set.actualReps !== "" &&
    Number.isFinite(value) &&
    value >= 0
    ? value
    : null;
}

function getAnalysis(exercise: WorkoutExercise) {
  let targetTotal = 0;
  let actualTotal = 0;
  let allReached = exercise.sets.length > 0;
  let enteredSets = 0;
  let validTargets = true;

  exercise.sets.forEach((set) => {
    const target = getTarget(set);
    const actual = getActual(set);

    if (target === null) {
      validTargets = false;
      allReached = false;
      return;
    }

    targetTotal += target;

    if (actual === null) {
      allReached = false;
      return;
    }

    enteredSets++;
    actualTotal += actual;

    if (actual < target) allReached = false;
  });

  return {
    targetTotal,
    actualTotal,
    allReached:
      validTargets &&
      enteredSets === exercise.sets.length &&
      allReached,
    enteredSets,
    totalSets: exercise.sets.length,
  };
}

function getAverageWeight(exercise: WorkoutExercise) {
  const values = exercise.sets
    .filter((set) => set.actualWeight.trim() !== "")
    .map((set) => Number(set.actualWeight))
    .filter(Number.isFinite);

  if (values.length === 0) return null;

  return values.reduce((sum, value) => sum + value, 0) / values.length;
}

function LineChart({
  values,
  labels,
  unit,
  title,
}: {
  values: number[];
  labels: string[];
  unit: string;
  title: string;
}) {
  const width = 320;
  const height = 155;
  const left = 30;
  const right = 12;
  const top = 18;
  const bottom = 25;

  const minValue = Math.min(...values);
  const maxValue = Math.max(...values);
  const padding = maxValue === minValue
    ? Math.max(Math.abs(maxValue) * 0.15, 1)
    : (maxValue - minValue) * 0.15;

  const low = minValue - padding;
  const high = maxValue + padding;

  const points = values.map((value, index) => {
    const x =
      values.length === 1
        ? width / 2
        : left +
          (index / (values.length - 1)) * (width - left - right);

    const y =
      top +
      ((high - value) / (high - low)) * (height - top - bottom);

    return { x, y, value };
  });

  const pointString = points
    .map((point) => `${point.x},${point.y}`)
    .join(" ");

  return (
    <div className="rounded-xl bg-[#090D12] p-3">
      <div className="mb-2 text-sm font-semibold">{title}</div>

      <svg
        viewBox={`0 0 ${width} ${height}`}
        className="w-full overflow-visible"
        role="img"
        aria-label={`${title}: ${values.join(", ")}`}
      >
        {[0, 1, 2].map((line) => {
          const y = top + (line / 2) * (height - top - bottom);
          return (
            <line
              key={line}
              x1={left}
              x2={width - right}
              y1={y}
              y2={y}
              stroke="#263441"
              strokeWidth="1"
              strokeDasharray="4 4"
            />
          );
        })}

        {values.length > 1 && (
          <polyline
            points={pointString}
            fill="none"
            stroke="#38D9D0"
            strokeWidth="3"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        )}

        {points.map((point, index) => (
          <g key={index}>
            <circle
              cx={point.x}
              cy={point.y}
              r="4"
              fill="#38D9D0"
              stroke="#090D12"
              strokeWidth="2"
            />
            <text
              x={point.x}
              y={point.y - 10}
              textAnchor="middle"
              fill="#EDF5F7"
              fontSize="10"
            >
              {Number(point.value.toFixed(1))}
            </text>
            <text
              x={point.x}
              y={height - 5}
              textAnchor="middle"
              fill="#8B9AA7"
              fontSize="9"
            >
              {labels[index]}
            </text>
          </g>
        ))}
      </svg>

      <div className="text-right text-xs text-[#8B9AA7]">{unit}</div>
    </div>
  );
}

export default function AnalysisPage() {
  const [logs, setLogs] = useState<WorkoutLog[]>([]);
  const [selectedId, setSelectedId] = useState("");
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    try {
      const saved = localStorage.getItem(LOG_KEY);
      if (saved) {
        const parsed = JSON.parse(saved) as WorkoutLog[];
        setLogs(parsed);
      }
    } catch {
      setLogs([]);
    }
    setLoaded(true);
  }, []);

  const sessions: Session[] = useMemo(
    () =>
      logs.flatMap((log) =>
        log.exercises.map((exercise) => ({
          logId: log.id,
          date: log.date,
          dayName: log.dayName,
          exercise,
        }))
      ),
    [logs]
  );

  const exerciseOptions = useMemo(() => {
    const map = new Map<string, string>();

    sessions.forEach((session) => {
      const id = session.exercise.exerciseId || session.exercise.name;
      if (!map.has(id)) map.set(id, session.exercise.name);
    });

    return Array.from(map.entries());
  }, [sessions]);

  useEffect(() => {
    if (
      exerciseOptions.length > 0 &&
      !exerciseOptions.some(([id]) => id === selectedId)
    ) {
      setSelectedId(exerciseOptions[0][0]);
    }
  }, [exerciseOptions, selectedId]);

  const history = sessions
    .filter(
      (session) =>
        (session.exercise.exerciseId || session.exercise.name) === selectedId
    )
    .sort((a, b) => a.date.localeCompare(b.date));

  const latest = history[history.length - 1];
  const previous = history[history.length - 2];

  const latestAnalysis = latest ? getAnalysis(latest.exercise) : null;
  const previousAnalysis = previous
    ? getAnalysis(previous.exercise)
    : null;

  const completedCount = sessions.filter((session) =>
    getAnalysis(session.exercise).allReached
  ).length;

  const repValues = history.map(
    (session) => getAnalysis(session.exercise).actualTotal
  );

  const weightValues = history
    .map((session) => getAverageWeight(session.exercise))
    .filter((value): value is number => value !== null);

  const weightLabels = history
    .filter((session) => getAverageWeight(session.exercise) !== null)
    .map((session) => formatDate(session.date).slice(0, 5));

  if (!loaded) {
    return (
      <main className="min-h-screen bg-[#090D12] p-6 text-white">
        Laden...
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-[#090D12] px-4 py-6 text-[#EDF5F7]">
      <div className="mx-auto max-w-3xl space-y-8">
        <Link
          href="/training/workout"
          className="inline-flex items-center gap-2 text-sm text-[#8B9AA7] hover:text-white"
        >
          <ArrowLeft size={17} />
          Zurück zum Training
        </Link>

        <header>
          <div className="mb-2 flex items-center gap-2 text-[#38D9D0]">
            <ChartLine size={22} />
            <span className="text-sm font-semibold tracking-widest">
              APEX ANALYSE
            </span>
          </div>
          <h1 className="text-3xl font-bold">Leistungsentwicklung</h1>
          <p className="mt-2 text-sm text-[#8B9AA7]">
            Verfolge deine Entwicklung über mehrere Trainingseinheiten.
          </p>
        </header>

        {exerciseOptions.length === 0 ? (
          <div className="rounded-2xl border border-white/10 bg-[#111923] p-6 text-center">
            <Dumbbell size={32} className="mx-auto mb-3 text-[#38D9D0]" />
            <h2 className="font-semibold">Noch keine Trainingsdaten</h2>
            <p className="mt-2 text-sm text-[#8B9AA7]">
              Speichere zuerst eine Trainingseinheit, damit APEX deine
              Entwicklung darstellen kann.
            </p>
            <Link
              href="/training/workout"
              className="mt-4 inline-block rounded-xl bg-[#38D9D0] px-5 py-3 font-semibold text-[#090D12]"
            >
              Zum Training
            </Link>
          </div>
        ) : (
          <>
            <section className="grid grid-cols-2 gap-3">
              <div className="rounded-2xl border border-white/10 bg-[#111923] p-4">
                <div className="mb-2 flex items-center gap-2 text-sm text-[#8B9AA7]">
                  <Dumbbell size={16} />
                  Übungen
                </div>
                <div className="text-3xl font-bold">
                  {exerciseOptions.length}
                </div>
              </div>

              <div className="rounded-2xl border border-white/10 bg-[#111923] p-4">
                <div className="mb-2 flex items-center gap-2 text-sm text-[#8B9AA7]">
                  <Target size={16} />
                  Ziele erreicht
                </div>
                <div className="text-3xl font-bold text-[#38D9D0]">
                  {completedCount}
                </div>
                <div className="mt-1 text-xs text-[#8B9AA7]">
                  Erfolgreiche Übungseinheiten
                </div>
              </div>
            </section>

            <section className="space-y-3 rounded-2xl border border-white/10 bg-[#111923] p-4">
              <h2 className="text-lg font-semibold">Übung auswählen</h2>
              <select
                value={selectedId}
                onChange={(event) => setSelectedId(event.target.value)}
                className="w-full rounded-xl border border-white/10 bg-[#090D12] p-3 text-white"
              >
                {exerciseOptions.map(([id, name]) => (
                  <option key={id} value={id}>
                    {name}
                  </option>
                ))}
              </select>
              <p className="text-xs text-[#8B9AA7]">
                {history.length} gespeicherte Trainingseinheit(en) für diese
                Übung.
              </p>
            </section>

            {latest && latestAnalysis && (
              <>
                <section className="space-y-4 rounded-2xl border border-white/10 bg-[#111923] p-4">
                  <div>
                    <h2 className="text-xl font-semibold">
                      {latest.exercise.name}
                    </h2>
                    <div className="mt-1 flex items-center gap-2 text-xs text-[#8B9AA7]">
                      <CalendarDays size={13} />
                      Letztes Training: {formatDate(latest.date)}
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div className="rounded-xl bg-[#090D12] p-3">
                      <div className="text-xs text-[#8B9AA7]">
                        Tatsächliche Wdh.
                      </div>
                      <div className="mt-1 text-2xl font-bold">
                        {latestAnalysis.actualTotal}
                      </div>
                    </div>
                    <div className="rounded-xl bg-[#090D12] p-3">
                      <div className="text-xs text-[#8B9AA7]">
                        Geplante Wdh.
                      </div>
                      <div className="mt-1 text-2xl font-bold">
                        {latestAnalysis.targetTotal}
                      </div>
                    </div>
                  </div>

                  <div
                    className={
                      latestAnalysis.allReached
                        ? "rounded-xl bg-[#38D9D0]/10 p-3 text-sm text-[#38D9D0]"
                        : "rounded-xl bg-amber-500/10 p-3 text-sm text-amber-400"
                    }
                  >
                    {latestAnalysis.allReached
                      ? "Gesamtziel erreicht – alle Sätze haben ihr Wiederholungsziel geschafft."
                      : "Gesamtziel noch nicht erreicht – mindestens ein Satz hat sein Ziel verfehlt oder es fehlen Angaben."}
                  </div>

                  {previous && previousAnalysis && (
                    <div className="rounded-xl bg-[#090D12] p-3">
                      <div className="text-xs text-[#8B9AA7]">
                        Vergleich zur vorherigen Einheit
                      </div>
                      <div className="mt-2 flex items-center gap-2">
                        {latestAnalysis.actualTotal >
                        previousAnalysis.actualTotal ? (
                          <TrendingUp
                            size={19}
                            className="text-[#38D9D0]"
                          />
                        ) : latestAnalysis.actualTotal <
                          previousAnalysis.actualTotal ? (
                          <TrendingDown
                            size={19}
                            className="text-amber-400"
                          />
                        ) : (
                          <Minus size={19} className="text-[#8B9AA7]" />
                        )}
                        <span className="font-semibold">
                          {latestAnalysis.actualTotal -
                            previousAnalysis.actualTotal >
                          0
                            ? `+${latestAnalysis.actualTotal - previousAnalysis.actualTotal}`
                            : latestAnalysis.actualTotal -
                                previousAnalysis.actualTotal}{" "}
                          Wiederholungen insgesamt
                        </span>
                      </div>
                    </div>
                  )}
                </section>

                <section className="space-y-3 rounded-2xl border border-white/10 bg-[#111923] p-4">
                  <h2 className="text-xl font-semibold">
                    Verlauf der Wiederholungen
                  </h2>
                  {history.length > 1 ? (
                    <LineChart
                      values={repValues}
                      labels={history.map((item) =>
                        formatDate(item.date).slice(0, 5)
                      )}
                      unit="Wiederholungen insgesamt"
                      title="Erreichte Wiederholungen"
                    />
                  ) : (
                    <p className="text-sm text-[#8B9AA7]">
                      Für einen Verlauf benötigst du mindestens zwei
                      gespeicherte Einheiten dieser Übung.
                    </p>
                  )}
                </section>

                <section className="space-y-3 rounded-2xl border border-white/10 bg-[#111923] p-4">
                  <h2 className="text-xl font-semibold">
                    Verlauf der Gewichte
                  </h2>
                  {weightValues.length > 1 ? (
                    <>
                      <LineChart
                        values={weightValues}
                        labels={weightLabels}
                        unit="Durchschnittliches Gewicht pro Satz (kg)"
                        title="Durchschnitt der eingetragenen Satzgewichte"
                      />
                      <p className="text-xs text-[#8B9AA7]">
                        Negative Werte stehen für Unterstützung. Ein höherer
                        Wert bedeutet hier mehr zusätzliches Gewicht oder
                        weniger Unterstützung. Die Durchschnittswerte sind
                        nur ein Überblick, da sich die Satzgewichte innerhalb
                        einer Einheit unterscheiden können.
                      </p>
                    </>
                  ) : (
                    <p className="text-sm text-[#8B9AA7]">
                      Für einen Gewichtsverlauf benötigst du mindestens zwei
                      Einheiten mit eingetragenen Gewichten.
                    </p>
                  )}
                </section>

                <section className="space-y-3 rounded-2xl border border-white/10 bg-[#111923] p-4">
                  <h2 className="text-xl font-semibold">
                    Einzelne Trainingseinheiten
                  </h2>

                  {[...history].reverse().map((session) => {
                    const result = getAnalysis(session.exercise);
                    const average = getAverageWeight(session.exercise);

                    return (
                      <div
                        key={session.logId}
                        className="rounded-xl bg-[#090D12] p-3"
                      >
                        <div className="flex items-center justify-between gap-2">
                          <div>
                            <div className="font-semibold">
                              {formatDate(session.date)}
                            </div>
                            <div className="text-xs text-[#8B9AA7]">
                              {session.dayName}
                            </div>
                          </div>
                          <div className="text-right">
                            <div className="font-semibold">
                              {result.actualTotal} / {result.targetTotal}
                            </div>
                            <div className="text-xs text-[#8B9AA7]">
                              Wiederholungen
                            </div>
                          </div>
                        </div>

                        <div className="mt-2 text-xs text-[#8B9AA7]">
                          {result.allReached
                            ? "Gesamtziel erreicht"
                            : "Gesamtziel nicht erreicht"}
                          {average !== null &&
                            ` · Ø ${formatWeight(average)}`}
                        </div>
                      </div>
                    );
                  })}
                </section>
              </>
            )}
          </>
        )}
      </div>
    </main>
  );
}
