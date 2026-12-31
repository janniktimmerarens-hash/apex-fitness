
"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  TrendingUp,
  TrendingDown,
  Minus,
  Target,
  Dumbbell,
  CalendarDays,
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

const LOG_KEY = "apex-workout-logs-v1";

type ExerciseSession = {
  date: string;
  logId: string;
  dayName: string;
  exercise: WorkoutExercise;
};

function formatDate(value: string) {
  if (!value) return "Unbekannt";
  const [year, month, day] = value.split("-");
  return `${day}.${month}.${year}`;
}

function formatWeight(weight: number | null) {
  if (weight === null) return "Kein Gewicht";
  if (weight < 0) return `${Math.abs(weight)} kg Unterstützung`;
  return `${weight} kg`;
}

function getTarget(set: WorkoutSet) {
  const value = Number.parseInt(set.targetReps, 10);
  return Number.isFinite(value) && value >= 0 ? value : null;
}

function getActual(set: WorkoutSet) {
  const value = Number(set.actualReps);
  return set.actualReps !== "" && Number.isFinite(value) && value >= 0
    ? value
    : null;
}

function getAnalysis(exercise: WorkoutExercise) {
  let targetTotal = 0;
  let actualTotal = 0;
  let allReached = true;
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

    if (actual < target) {
      allReached = false;
    }
  });

  return {
    targetTotal,
    actualTotal,
    allReached:
      validTargets &&
      enteredSets === exercise.sets.length &&
      exercise.sets.length > 0 &&
      allReached,
    enteredSets,
    totalSets: exercise.sets.length,
  };
}

function getAverageWeight(exercise: WorkoutExercise) {
  const values = exercise.sets
    .map((set) => set.actualWeight)
    .filter((value) => value !== "")
    .map(Number)
    .filter(Number.isFinite);

  if (values.length === 0) return null;

  return values.reduce((sum, value) => sum + value, 0) / values.length;
}

export default function AnalysisPage() {
  const [logs, setLogs] = useState<WorkoutLog[]>([]);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    try {
      const saved = localStorage.getItem(LOG_KEY);
      if (saved) {
        setLogs(JSON.parse(saved));
      }
    } catch {
      setLogs([]);
    }

    setLoaded(true);
  }, []);

  const sessions: ExerciseSession[] = logs.flatMap((log) =>
    log.exercises.map((exercise) => ({
      date: log.date,
      logId: log.id,
      dayName: log.dayName,
      exercise,
    }))
  );

  const exerciseNames = Array.from(
    new Map(
      sessions.map((session) => [
        session.exercise.exerciseId || session.exercise.name,
        session.exercise.name,
      ])
    ).entries()
  );

  const exerciseAnalyses = exerciseNames.map(([id, name]) => {
    const history = sessions
      .filter(
        (session) =>
          (session.exercise.exerciseId || session.exercise.name) === id
      )
      .sort((a, b) => b.date.localeCompare(a.date));

    const latest = history[0];
    const previous = history[1];

    const currentAnalysis = getAnalysis(latest.exercise);
    const previousAnalysis = previous
      ? getAnalysis(previous.exercise)
      : null;

    const repDifference = previousAnalysis
      ? currentAnalysis.actualTotal - previousAnalysis.actualTotal
      : null;

    const currentWeight = getAverageWeight(latest.exercise);
    const previousWeight = previous
      ? getAverageWeight(previous.exercise)
      : null;

    return {
      id,
      name,
      history,
      latest,
      previous,
      currentAnalysis,
      previousAnalysis,
      repDifference,
      currentWeight,
      previousWeight,
    };
  });

  const completedCount = exerciseAnalyses.filter(
    (item) => item.currentAnalysis.allReached
  ).length;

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
            <TrendingUp size={22} />
            <span className="text-sm font-semibold tracking-widest">
              APEX ANALYSE
            </span>
          </div>

          <h1 className="text-3xl font-bold">Leistungsentwicklung</h1>
          <p className="mt-2 text-sm text-[#8B9AA7]">
            Vergleiche deine Übungen und erkenne deine Entwicklung.
          </p>
        </header>

        {exerciseAnalyses.length === 0 ? (
          <div className="rounded-2xl border border-white/10 bg-[#111923] p-6 text-center">
            <Dumbbell
              size={32}
              className="mx-auto mb-3 text-[#38D9D0]"
            />
            <h2 className="font-semibold">Noch keine Daten vorhanden</h2>
            <p className="mt-2 text-sm text-[#8B9AA7]">
              Speichere zuerst eine Trainingseinheit. Danach kann APEX deine
              Leistung analysieren.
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
                  {exerciseAnalyses.length}
                </div>
                <div className="mt-1 text-xs text-[#8B9AA7]">
                  Mit gespeicherten Daten
                </div>
              </div>

              <div className="rounded-2xl border border-white/10 bg-[#111923] p-4">
                <div className="mb-2 flex items-center gap-2 text-sm text-[#8B9AA7]">
                  <Target size={16} />
                  Ziele erreicht
                </div>
                <div className="text-3xl font-bold text-[#38D9D0]">
                  {completedCount}/{exerciseAnalyses.length}
                </div>
                <div className="mt-1 text-xs text-[#8B9AA7]">
                  Bei der letzten Einheit
                </div>
              </div>
            </section>

            <section className="space-y-4">
              <h2 className="text-xl font-semibold">Deine Übungen</h2>

              {exerciseAnalyses.map((item) => {
                const analysis = item.currentAnalysis;

                return (
                  <article
                    key={item.id}
                    className="space-y-4 rounded-2xl border border-white/10 bg-[#111923] p-4"
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <h3 className="text-lg font-semibold">
                          {item.name}
                        </h3>
                        <div className="mt-1 flex items-center gap-2 text-xs text-[#8B9AA7]">
                          <CalendarDays size={13} />
                          Letztes Training: {formatDate(item.latest.date)}
                        </div>
                      </div>

                      {analysis.allReached ? (
                        <span className="rounded-lg bg-[#38D9D0]/10 px-2 py-1 text-xs font-semibold text-[#38D9D0]">
                          Ziel erreicht
                        </span>
                      ) : (
                        <span className="rounded-lg bg-amber-500/10 px-2 py-1 text-xs font-semibold text-amber-400">
                          Ziel offen
                        </span>
                      )}
                    </div>

                    <div className="grid grid-cols-2 gap-3">
                      <div className="rounded-xl bg-[#090D12] p-3">
                        <div className="text-xs text-[#8B9AA7]">
                          Tatsächliche Wdh.
                        </div>
                        <div className="mt-1 text-2xl font-bold">
                          {analysis.actualTotal}
                        </div>
                      </div>

                      <div className="rounded-xl bg-[#090D12] p-3">
                        <div className="text-xs text-[#8B9AA7]">
                          Geplante Wdh.
                        </div>
                        <div className="mt-1 text-2xl font-bold">
                          {analysis.targetTotal}
                        </div>
                      </div>
                    </div>

                    <div className="space-y-2">
                      <div className="flex justify-between text-xs text-[#8B9AA7]">
                        <span>Gesamtleistung</span>
                        <span>
                          {analysis.actualTotal} / {analysis.targetTotal}
                        </span>
                      </div>

                      <div className="h-2 overflow-hidden rounded-full bg-[#090D12]">
                        <div
                          className="h-full rounded-full bg-[#38D9D0]"
                          style={{
                            width:
                              analysis.targetTotal > 0
                                ? `${Math.min(
                                    100,
                                    (analysis.actualTotal /
                                      analysis.targetTotal) *
                                      100
                                  )}%`
                                : "0%",
                          }}
                        />
                      </div>
                    </div>

                    <div className="rounded-xl bg-[#090D12] p-3">
                      <div className="text-xs text-[#8B9AA7]">
                        Vergleich zur vorherigen Einheit
                      </div>

                      {item.previous && item.previousAnalysis ? (
                        <div className="mt-2 flex items-center gap-2">
                          {item.repDifference! > 0 ? (
                            <TrendingUp
                              size={19}
                              className="text-[#38D9D0]"
                            />
                          ) : item.repDifference! < 0 ? (
                            <TrendingDown
                              size={19}
                              className="text-amber-400"
                            />
                          ) : (
                            <Minus size={19} className="text-[#8B9AA7]" />
                          )}

                          <span className="font-semibold">
                            {item.repDifference! > 0
                              ? `+${item.repDifference} Wiederholungen`
                              : item.repDifference! < 0
                                ? `${item.repDifference} Wiederholungen`
                                : "Gleiche Wiederholungsanzahl"}
                          </span>
                        </div>
                      ) : (
                        <p className="mt-2 text-sm text-[#8B9AA7]">
                          Noch kein vorheriges Training zum Vergleichen.
                        </p>
                      )}

                      {item.previous && (
                        <p className="mt-1 text-xs text-[#8B9AA7]">
                          Vorheriges Training:{" "}
                          {formatDate(item.previous.date)}
                        </p>
                      )}
                    </div>

                    <div className="space-y-2">
                      <div className="text-xs font-semibold text-[#8B9AA7]">
                        Sätze der letzten Einheit
                      </div>

                      {item.latest.exercise.sets.map((set, index) => {
                        const actual = getActual(set);
                        const target = getTarget(set);
                        const reached =
                          actual !== null &&
                          target !== null &&
                          actual >= target;

                        return (
                          <div
                            key={index}
                            className="flex items-center justify-between rounded-lg bg-[#090D12] px-3 py-2 text-sm"
                          >
                            <span className="text-[#8B9AA7]">
                              Satz {index + 1}
                            </span>
                            <span>
                              {actual === null ? "–" : actual} /{" "}
                              {target === null ? "–" : target} Wdh.
                            </span>
                            <span
                              className={
                                reached
                                  ? "text-[#38D9D0]"
                                  : "text-amber-400"
                              }
                            >
                              {reached ? "Erreicht" : "Offen"}
                            </span>
                          </div>
                        );
                      })}
                    </div>

                    <div className="border-t border-white/10 pt-3">
                      <div className="text-xs text-[#8B9AA7]">
                        Gewichte der letzten Einheit
                      </div>
                      <div className="mt-2 flex flex-wrap gap-2">
                        {item.latest.exercise.sets.map((set, index) => (
                          <span
                            key={index}
                            className="rounded-lg bg-[#090D12] px-3 py-2 text-xs"
                          >
                            S{index + 1}:{" "}
                            {set.actualWeight === ""
                              ? "–"
                              : formatWeight(Number(set.actualWeight))}
                          </span>
                        ))}
                      </div>
                    </div>

                    <div className="text-xs text-[#8B9AA7]">
                      {item.history.length} gespeicherte Einheit(en) für diese
                      Übung
                    </div>
                  </article>
                );
              })}
            </section>
          </>
        )}
      </div>
    </main>
  );
}
