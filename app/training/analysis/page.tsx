
"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  ChevronDown,
  ChevronUp,
  TrendingUp,
  Activity,
  Dumbbell,
  CalendarDays,
  Info,
  AlertTriangle,
  CheckCircle2,
  CircleHelp,
  Lightbulb,
  PlusCircle,
  Repeat2,
  Check,
} from "lucide-react";

import {
  MUSCLES,
  EXERCISES,
  getMuscleInfo,
  type MuscleId,
} from "../../../lib/exercise-database";

import { findExerciseAnywhere } from "../../../lib/exercise-lookup";

const LOG_KEY = "apex-workout-logs-v1";
const PLAN_KEY = "apex-training-plan-v1";

type WorkoutSet = {
  targetReps?: string | number;
  actualReps?: string | number;
  targetWeight?: number | null;
  actualWeight?: number | null;
  weight?: number | null;
  completed?: boolean;
};

type WorkoutExercise = {
  id?: string;
  exerciseId?: string;
  name: string;
  sets: WorkoutSet[];
};

type WorkoutLog = {
  id: string;
  date: string;
  dayName?: string;
  exercises: WorkoutExercise[];
};

type TrainingExercise = {
  id: string;
  name: string;
  sets: number;
  reps: string;
  weights: (number | null)[];
};

type TrainingDay = {
  id: string;
  name: string;
  exercises: TrainingExercise[];
};

type MuscleStatus = "good" | "partial" | "none" | "unknown";

type MuscleCoverage = {
  id: MuscleId;
  direct: number;
  indirect: number;
  effective: number;
  status: MuscleStatus;
};

type ExerciseCoverage = {
  name: string;
  sets: number;
  mapped: boolean;
};

type ChartPoint = {
  date: string;
  reps: number;
  weight: number | null;
};

function readStorage<T>(key: string, fallback: T): T {
  if (typeof window === "undefined") return fallback;

  try {
    const raw = localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

function toNumber(value: unknown): number | null {
  if (typeof value === "number" && Number.isFinite(value)) {
    return value;
  }

  if (typeof value === "string" && value.trim() !== "") {
    const parsed = Number(value.replace(",", "."));
    return Number.isFinite(parsed) ? parsed : null;
  }

  return null;
}

function formatDate(value: string) {
  const date = new Date(`${value}T12:00:00`);

  if (Number.isNaN(date.getTime())) return value;

  return date.toLocaleDateString("de-DE", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
  });
}

function formatWeight(value: number | null) {
  if (value === null) return "–";
  if (value < 0) return `${Math.abs(value)} kg Unterstützung`;
  return `${value} kg`;
}

function normalizeName(name: string) {
  return name.trim().toLowerCase().replace(/\s+/g, " ");
}

function statusColor(status: MuscleStatus) {
  switch (status) {
    case "good":
      return {
        bg: "bg-emerald-500/15",
        border: "border-emerald-500/40",
        text: "text-emerald-400",
        dot: "#34D399",
      };

    case "partial":
      return {
        bg: "bg-amber-500/15",
        border: "border-amber-500/40",
        text: "text-amber-400",
        dot: "#FBBF24",
      };

    case "none":
      return {
        bg: "bg-red-500/15",
        border: "border-red-500/40",
        text: "text-red-400",
        dot: "#F87171",
      };

    default:
      return {
        bg: "bg-slate-500/15",
        border: "border-slate-500/40",
        text: "text-slate-400",
        dot: "#94A3B8",
      };
  }
}

function statusLabel(status: MuscleStatus) {
  switch (status) {
    case "good":
      return "Im Plan berücksichtigt";
    case "partial":
      return "Gering berücksichtigt";
    case "none":
      return "Nicht berücksichtigt";
    default:
      return "Daten unvollständig";
  }
}

function StatusDot({ status }: { status: MuscleStatus }) {
  const colors = statusColor(status);

  return (
    <span
      className="inline-block h-2.5 w-2.5 shrink-0 rounded-full"
      style={{ backgroundColor: colors.dot }}
    />
  );
}

function getCoverageStatus(
  direct: number,
  indirect: number,
  hasUnknownExercises: boolean
): MuscleStatus {
  const effective = direct + indirect * 0.5;

  // Interne Orientierung, keine wissenschaftlich festgelegte Vorgabe.
  if (effective >= 4) return "good";
  if (effective > 0) return "partial";
  if (hasUnknownExercises) return "unknown";

  return "none";
}

function calculateCoverage(days: TrainingDay[]) {
  const direct: Record<string, number> = {};
  const indirect: Record<string, number> = {};
  const exerciseResults: ExerciseCoverage[] = [];

  const hasUnknownExercises = (days ?? []).some((day) =>
    (day.exercises ?? []).some(
      (exercise) => !findExerciseAnywhere(exercise.name)
    )
  );

  for (const day of days ?? []) {
    for (const exercise of day.exercises ?? []) {
      const setCount = Math.max(0, Number(exercise.sets) || 0);
      const definition = findExerciseAnywhere(exercise.name);

      exerciseResults.push({
        name: exercise.name,
        sets: setCount,
        mapped: Boolean(definition),
      });

      if (!definition) continue;

      for (const muscleId of definition.primaryMuscles) {
        direct[muscleId] = (direct[muscleId] ?? 0) + setCount;
      }

      for (const muscleId of definition.secondaryMuscles) {
        indirect[muscleId] = (indirect[muscleId] ?? 0) + setCount;
      }
    }
  }

  const muscles: MuscleCoverage[] = MUSCLES.map((muscle) => {
    const directSets = direct[muscle.id] ?? 0;
    const indirectSets = indirect[muscle.id] ?? 0;

    return {
      id: muscle.id,
      direct: directSets,
      indirect: indirectSets,
      effective: directSets + indirectSets * 0.5,
      status: getCoverageStatus(
        directSets,
        indirectSets,
        hasUnknownExercises
      ),
    };
  });

  return {
    muscles,
    exerciseResults,
    hasUnknownExercises,
  };
}

function getGroupStatus(items: MuscleCoverage[]): MuscleStatus {
  if (items.length === 0) return "unknown";

  if (items.every((item) => item.status === "unknown")) {
    return "unknown";
  }

  if (items.some((item) => item.status === "good")) return "good";
  if (items.some((item) => item.status === "partial")) return "partial";
  if (items.some((item) => item.status === "unknown")) return "unknown";

  return "none";
}

function createExerciseSuggestions(
  coverage: MuscleCoverage[],
  plan: TrainingDay[]
) {
  const existingIds = new Set<string>();
  const existingNames = new Set<string>();

  for (const day of plan) {
    for (const exercise of day.exercises ?? []) {
      existingNames.add(normalizeName(exercise.name));

      const definition = findExerciseAnywhere(exercise.name);
      if (definition) existingIds.add(definition.id);
    }
  }

  return coverage
    .filter(
      (item) => item.status === "none" || item.status === "partial"
    )
    .map((item) => {
      const muscle = getMuscleInfo(item.id);

      const suggestions = EXERCISES.filter((exercise) => {
        const targetsMuscle = exercise.primaryMuscles.includes(item.id);

        const alreadyInPlan =
          existingIds.has(exercise.id) ||
          existingNames.has(normalizeName(exercise.name)) ||
          exercise.aliases.some((alias) =>
            existingNames.has(normalizeName(alias))
          );

        return targetsMuscle && !alreadyInPlan;
      });

      return {
        muscleId: item.id,
        muscleName: muscle?.name ?? item.id,
        group: muscle?.group ?? "Sonstige",
        status: item.status,
        direct: item.direct,
        indirect: item.indirect,
        suggestions,
      };
    })
    .filter((item) => item.suggestions.length > 0);
}

function findRepeatedExercises(plan: TrainingDay[]) {
  const occurrences: Record<
    string,
    { name: string; days: string[] }
  > = {};

  for (const day of plan) {
    for (const exercise of day.exercises ?? []) {
      const key = normalizeName(exercise.name);

      if (!occurrences[key]) {
        occurrences[key] = {
          name: exercise.name,
          days: [],
        };
      }

      if (!occurrences[key].days.includes(day.name)) {
        occurrences[key].days.push(day.name);
      }
    }
  }

  return Object.values(occurrences).filter(
    (item) => item.days.length > 1
  );
}

function LineChart({
  points,
  valueKey,
  label,
}: {
  points: ChartPoint[];
  valueKey: "reps" | "weight";
  label: string;
}) {
  const values = points
    .map((point) => point[valueKey])
    .filter((value): value is number => value !== null);

  if (values.length < 2) {
    return (
      <div className="flex h-40 items-center justify-center rounded-xl border border-slate-800 bg-slate-900/60 text-sm text-slate-500">
        Noch nicht genügend Trainingsdaten für einen Verlauf.
      </div>
    );
  }

  const width = 600;
  const height = 190;
  const padding = 28;
  const min = Math.min(...values);
  const max = Math.max(...values);
  const range = max - min || 1;

  const plotted = points
    .map((point, index) => ({
      index,
      value: point[valueKey],
    }))
    .filter(
      (point): point is { index: number; value: number } =>
        point.value !== null
    );

  const coordinates = plotted.map((point) => {
    const x =
      padding +
      (point.index / Math.max(points.length - 1, 1)) *
        (width - padding * 2);

    const y =
      height -
      padding -
      ((point.value - min) / range) * (height - padding * 2);

    return `${x},${y}`;
  });

  return (
    <div className="rounded-xl border border-slate-800 bg-slate-900/60 p-3">
      <div className="mb-2 flex items-center justify-between">
        <p className="text-sm font-medium text-slate-200">{label}</p>
        <p className="text-xs text-slate-500">
          {min === max ? min : `${min} – ${max}`}
        </p>
      </div>

      <svg
        viewBox={`0 0 ${width} ${height}`}
        className="h-auto w-full"
        role="img"
        aria-label={`${label} im zeitlichen Verlauf`}
      >
        {[0, 1, 2, 3].map((line) => {
          const y =
            padding + (line / 3) * (height - padding * 2);

          return (
            <line
              key={line}
              x1={padding}
              x2={width - padding}
              y1={y}
              y2={y}
              stroke="#263442"
              strokeDasharray="4 5"
            />
          );
        })}

        {coordinates.length > 1 && (
          <polyline
            points={coordinates.join(" ")}
            fill="none"
            stroke="#38D9D0"
            strokeWidth="3"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        )}

        {plotted.map((point, index) => {
          const [x, y] = coordinates[index].split(",");

          return (
            <circle
              key={`${point.index}-${point.value}`}
              cx={x}
              cy={y}
              r="4.5"
              fill="#38D9D0"
              stroke="#090D12"
              strokeWidth="2"
            />
          );
        })}
      </svg>

      <div className="mt-1 flex justify-between text-xs text-slate-500">
        <span>{formatDate(points[0].date)}</span>
        <span>{formatDate(points[points.length - 1].date)}</span>
      </div>
    </div>
  );
}

function MuscleFigure({
  coverage,
}: {
  coverage: MuscleCoverage[];
}) {
  const groups = [
    "Brust",
    "Schulter",
    "Trizeps",
    "Bizeps",
    "Unterarme",
    "Rücken",
    "Unterer Rücken",
    "Bauch",
    "Gesäß",
    "Adduktoren",
    "Quadrizeps",
    "Beinbeuger",
    "Waden",
  ];

  const groupStatuses = groups.map((group) => {
    const items = MUSCLES.filter(
      (muscle) => muscle.group === group
    ).map((muscle) =>
      coverage.find((item) => item.id === muscle.id)!
    );

    return {
      group,
      status: getGroupStatus(items),
    };
  });

  const get = (group: string) =>
    statusColor(
      groupStatuses.find((item) => item.group === group)?.status ??
        "unknown"
    ).dot;

  const region = (
    x: number,
    y: number,
    width: number,
    height: number,
    group: string,
    rx = 7
  ) => (
    <rect
      x={x}
      y={y}
      width={width}
      height={height}
      rx={rx}
      fill={get(group)}
      opacity="0.95"
    />
  );

  const baseBody = (
    <g fill="#475569">
      <circle cx="80" cy="24" r="17" />

      <path d="M58 48 Q80 39 102 48 L108 111 L101 151 L59 151 L52 111 Z" />

      <path d="M56 48 L43 55 L35 116 L40 158 L51 158 L53 113 L65 64 Z" />
      <path d="M104 48 L117 55 L125 116 L120 158 L109 158 L107 113 L95 64 Z" />

      <path d="M59 149 L101 149 L106 220 L91 220 L80 181 L69 220 L54 220 Z" />

      <path d="M54 218 L75 218 L72 278 L51 278 Z" />
      <path d="M85 218 L106 218 L109 278 L88 278 Z" />

      <path d="M51 276 L72 276 L68 319 L48 319 Z" />
      <path d="M88 276 L109 276 L112 319 L92 319 Z" />
    </g>
  );

  return (
    <div className="grid grid-cols-2 gap-3">
      <div className="rounded-xl border border-slate-800 bg-slate-900/60 p-3">
        <p className="mb-2 text-center text-xs font-semibold uppercase tracking-wider text-slate-400">
          Vorderseite
        </p>

        <svg
          viewBox="0 0 160 330"
          className="mx-auto h-64 w-full"
          role="img"
          aria-label="Schematische Muskelansicht von vorne"
        >
          {baseBody}

          {region(43, 52, 16, 25, "Schulter")}
          {region(101, 52, 16, 25, "Schulter")}

          {region(57, 57, 22, 29, "Brust")}
          {region(81, 57, 22, 29, "Brust")}

          {region(62, 92, 36, 48, "Bauch")}

          {region(39, 78, 13, 35, "Bizeps")}
          {region(108, 78, 13, 35, "Bizeps")}

          {region(34, 117, 13, 37, "Unterarme")}
          {region(113, 117, 13, 37, "Unterarme")}

          {region(54, 158, 22, 57, "Quadrizeps")}
          {region(84, 158, 22, 57, "Quadrizeps")}

          {region(73, 147, 14, 9, "Adduktoren", 3)}

          {region(53, 222, 19, 53, "Waden")}
          {region(88, 222, 19, 53, "Waden")}

          {region(49, 286, 19, 25, "Waden")}
          {region(92, 286, 19, 25, "Waden")}
        </svg>
      </div>

      <div className="rounded-xl border border-slate-800 bg-slate-900/60 p-3">
        <p className="mb-2 text-center text-xs font-semibold uppercase tracking-wider text-slate-400">
          Rückseite
        </p>

        <svg
          viewBox="0 0 160 330"
          className="mx-auto h-64 w-full"
          role="img"
          aria-label="Schematische Muskelansicht von hinten"
        >
          {baseBody}

          {region(43, 52, 16, 25, "Schulter")}
          {region(101, 52, 16, 25, "Schulter")}

          {region(39, 78, 13, 35, "Trizeps")}
          {region(108, 78, 13, 35, "Trizeps")}

          {region(34, 117, 13, 37, "Unterarme")}
          {region(113, 117, 13, 37, "Unterarme")}

          {region(58, 55, 44, 43, "Rücken")}
          {region(63, 99, 34, 36, "Unterer Rücken")}

          {region(57, 140, 46, 20, "Gesäß")}

          {region(54, 160, 22, 55, "Beinbeuger")}
          {region(84, 160, 22, 55, "Beinbeuger")}

          {region(53, 222, 19, 53, "Waden")}
          {region(88, 222, 19, 53, "Waden")}

          {region(49, 286, 19, 25, "Waden")}
          {region(92, 286, 19, 25, "Waden")}
        </svg>
      </div>
    </div>
  );
}

function getExercisePoints(
  exerciseName: string,
  logs: WorkoutLog[]
): ChartPoint[] {
  const result: ChartPoint[] = [];

  const sortedLogs = [...logs].sort((a, b) =>
    a.date.localeCompare(b.date)
  );

  for (const log of sortedLogs) {
    const matchingExercise = (log.exercises ?? []).find(
      (exercise) =>
        normalizeName(exercise.name) === normalizeName(exerciseName)
    );

    if (!matchingExercise) continue;

    const completedSets = (matchingExercise.sets ?? []).filter(
      (set) => set.completed !== false
    );

    const reps = completedSets
      .map((set) => toNumber(set.actualReps))
      .filter((value): value is number => value !== null);

    const weights = completedSets
      .map((set) => toNumber(set.actualWeight ?? set.weight))
      .filter((value): value is number => value !== null);

    if (reps.length === 0 && weights.length === 0) continue;

    result.push({
      date: log.date,
      reps:
        reps.length > 0
          ? reps.reduce((sum, value) => sum + value, 0) / reps.length
          : 0,
      weight:
        weights.length > 0
          ? weights.reduce((sum, value) => sum + value, 0) /
            weights.length
          : null,
    });
  }

  return result.slice(-10);
}

type SuggestionItem = ReturnType<
  typeof createExerciseSuggestions
>[number];

function SuggestionCard({
  item,
  colors,
  plan,
  onApply,
}: {
  item: SuggestionItem;
  colors: ReturnType<typeof statusColor>;
  plan: TrainingDay[];
  onApply: (
    dayId: string,
    exerciseName: string,
    muscleId: MuscleId
  ) => void;
}) {
  const [selectedDays, setSelectedDays] = useState<
    Record<string, string>
  >({});

  const [appliedExercises, setAppliedExercises] = useState<string[]>([]);

  return (
    <div className="rounded-xl border border-slate-800 bg-slate-950/40 p-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <p className="font-semibold text-slate-100">
            {item.muscleName}
          </p>
          <p className="mt-0.5 text-xs text-slate-500">
            Muskelgruppe: {item.group}
          </p>
        </div>

        <span
          className={`rounded-lg border px-2 py-1 text-xs ${colors.bg} ${colors.border} ${colors.text}`}
        >
          {statusLabel(item.status)}
        </span>
      </div>

      <p className="mt-3 text-xs text-slate-400">
        Aktuell: {item.direct} direkte und {item.indirect} indirekte
        geplante Sätze.
      </p>

      <div className="mt-3 space-y-3">
        {item.suggestions.slice(0, 5).map((exercise) => {
          const selectedDay =
            selectedDays[exercise.id] ?? plan[0]?.id ?? "";

          const isSeatedCalfRaise =
            normalizeName(exercise.name) ===
            normalizeName("Wadenheben sitzend");

          const alreadyApplied = appliedExercises.includes(exercise.id);

          return (
            <div
              key={exercise.id}
              className="rounded-lg border border-slate-800 bg-[#111923] p-3"
            >
              <div className="flex items-start gap-3">
                <PlusCircle
                  className="mt-0.5 shrink-0 text-[#38D9D0]"
                  size={19}
                />

                <div className="min-w-0 flex-1">
                  <p className="font-medium text-slate-100">
                    {exercise.name}
                  </p>

                  <p className="mt-1 text-xs text-slate-400">
                    Diese Übung ist in der Datenbank als direkte
                    Übung für diesen Muskel hinterlegt.
                  </p>

                  <div className="mt-3 rounded-lg bg-slate-950/50 p-3">
                    <p className="text-xs font-medium text-slate-300">
                      Vorgeschlagener Umfang
                    </p>

                    <p className="mt-1 text-sm text-slate-400">
                      2 Sätze · 10–15 Wiederholungen
                    </p>

                    {isSeatedCalfRaise && (
                      <p className="mt-2 text-xs leading-relaxed text-amber-300">
                        Wenn du am ausgewählten Trainingstag mindestens
                        drei Sätze Wadenheben stehend hast, werden davon
                        zwei Sätze auf diese Übung umverteilt.
                      </p>
                    )}
                  </div>

                  <label className="mt-3 block text-xs text-slate-400">
                    In welchem Trainingstag ergänzen?
                  </label>

                  <select
                    value={selectedDay}
                    onChange={(event) =>
                      setSelectedDays((current) => ({
                        ...current,
                        [exercise.id]: event.target.value,
                      }))
                    }
                    className="mt-2 w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-white"
                  >
                    {plan.map((day) => (
                      <option key={day.id} value={day.id}>
                        {day.name}
                      </option>
                    ))}
                  </select>

                  <button
                    type="button"
                    disabled={!selectedDay || alreadyApplied}
                    onClick={() => {
                      onApply(
                        selectedDay,
                        exercise.name,
                        item.muscleId
                      );

                      setAppliedExercises((current) => [
                        ...current,
                        exercise.id,
                      ]);
                    }}
                    className="mt-3 flex w-full items-center justify-center gap-2 rounded-lg bg-[#38D9D0] px-3 py-2.5 text-sm font-semibold text-[#071012] transition hover:bg-[#6BE8E1] disabled:opacity-40"
                  >
                    {alreadyApplied ? (
                      <>
                        <Check size={16} />
                        In den Plan übernommen
                      </>
                    ) : (
                      <>
                        <PlusCircle size={16} />
                        Änderung in den Plan übernehmen
                      </>
                    )}
                  </button>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

export default function AnalysisPage() {
  const [logs, setLogs] = useState<WorkoutLog[]>([]);
  const [plan, setPlan] = useState<TrainingDay[]>([]);
  const [openGroups, setOpenGroups] = useState<string[]>([]);
  const [selectedExercise, setSelectedExercise] = useState("");
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    setLogs(readStorage<WorkoutLog[]>(LOG_KEY, []));
    setPlan(readStorage<TrainingDay[]>(PLAN_KEY, []));
    setLoaded(true);
  }, []);

  const coverageData = useMemo(
    () => calculateCoverage(plan),
    [plan]
  );

  const coverage = coverageData.muscles;

  const groupedMuscles = useMemo(() => {
    const groups: Record<string, MuscleCoverage[]> = {};

    for (const muscle of MUSCLES) {
      const item = coverage.find((entry) => entry.id === muscle.id);
      if (!item) continue;

      if (!groups[muscle.group]) groups[muscle.group] = [];
      groups[muscle.group].push(item);
    }

    return groups;
  }, [coverage]);

  const exerciseNames = useMemo(() => {
    const names = new Set<string>();

    for (const log of logs) {
      for (const exercise of log.exercises ?? []) {
        names.add(exercise.name);
      }
    }

    return Array.from(names);
  }, [logs]);

  useEffect(() => {
    if (!selectedExercise && exerciseNames.length > 0) {
      setSelectedExercise(exerciseNames[0]);
    }
  }, [exerciseNames, selectedExercise]);

  const chartPoints = useMemo(
    () => getExercisePoints(selectedExercise, logs),
    [selectedExercise, logs]
  );

  const unknownExercises = coverageData.exerciseResults.filter(
    (exercise) => !exercise.mapped
  );

  const totalPlannedSets = coverageData.exerciseResults.reduce(
    (sum, exercise) => sum + exercise.sets,
    0
  );

  const mappedExercises = coverageData.exerciseResults.filter(
    (exercise) => exercise.mapped
  );

  const suggestions = useMemo(
    () => createExerciseSuggestions(coverage, plan),
    [coverage, plan]
  );

  const repeatedExercises = useMemo(
    () => findRepeatedExercises(plan),
    [plan]
  );

  const lastSevenDays = useMemo(() => {
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const start = new Date(today);
    start.setDate(start.getDate() - 6);

    const uniqueDates = new Set(
      logs
        .map((log) => log.date)
        .filter((date) => {
          const parsed = new Date(`${date}T12:00:00`);
          return parsed >= start && parsed <= today;
        })
    );

    return uniqueDates.size;
  }, [logs]);

  const latestLog = useMemo(
    () =>
      [...logs].sort((a, b) => b.date.localeCompare(a.date))[0] ?? null,
    [logs]
  );

  function toggleGroup(group: string) {
    setOpenGroups((current) =>
      current.includes(group)
        ? current.filter((item) => item !== group)
        : [...current, group]
    );
  }

  function applyExerciseSuggestion(
    dayId: string,
    exerciseName: string,
    muscleId: MuscleId
  ) {
    const updatedPlan = plan.map((day) => {
      if (day.id !== dayId) return day;

      let exercises = [...(day.exercises ?? [])];

      const isSoleus = muscleId === "soleus";

      const isSeatedCalfRaise =
        normalizeName(exerciseName) ===
        normalizeName("Wadenheben sitzend");

      // Sonderfall: Schollenmuskel
      // Zwei Sätze stehendes Wadenheben werden umverteilt,
      // sofern mindestens drei Sätze vorhanden sind.
      if (isSoleus && isSeatedCalfRaise) {
        const standingIndex = exercises.findIndex((exercise) => {
          const definition = findExerciseAnywhere(exercise.name);

          return (
            normalizeName(exercise.name).includes("wadenheben stehend") ||
            normalizeName(definition?.name ?? "").includes(
              "wadenheben stehend"
            )
          );
        });

        if (standingIndex !== -1) {
          const standing = exercises[standingIndex];

          if (standing.sets >= 3) {
            const newStandingSets = standing.sets - 2;

            exercises[standingIndex] = {
              ...standing,
              sets: newStandingSets,
              weights: standing.weights.slice(0, newStandingSets),
            };
          }
        }
      }

      const existingIndex = exercises.findIndex(
        (exercise) =>
          normalizeName(exercise.name) === normalizeName(exerciseName)
      );

      if (existingIndex !== -1) {
        const existing = exercises[existingIndex];

        exercises[existingIndex] = {
          ...existing,
          sets: existing.sets + 2,
          weights: [
            ...existing.weights,
            null,
            null,
          ],
        };
      } else {
        exercises.push({
          id: `suggested-${Date.now()}-${Math.random()
            .toString(36)
            .slice(2, 8)}`,
          name: exerciseName,
          sets: 2,
          reps: "10-15",
          weights: [null, null],
        });
      }

      return {
        ...day,
        exercises,
      };
    });

    setPlan(updatedPlan);

    try {
      localStorage.setItem(PLAN_KEY, JSON.stringify(updatedPlan));
    } catch (error) {
      console.error("Trainingsplan konnte nicht gespeichert werden:", error);
    }
  }

  if (!loaded) {
    return (
      <main className="min-h-screen bg-[#090D12] p-5 text-[#EDF5F7]">
        Analyse wird geladen …
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-[#090D12] px-4 py-6 text-[#EDF5F7] sm:px-6">
      <div className="mx-auto max-w-5xl">
        <Link
          href="/training"
          className="mb-5 inline-flex items-center gap-2 text-sm text-slate-400 transition hover:text-[#38D9D0]"
        >
          <ArrowLeft size={17} />
          Zurück zum Training
        </Link>

        <div className="mb-7">
          <p className="mb-1 text-xs font-semibold uppercase tracking-[0.2em] text-[#38D9D0]">
            APEX COACH
          </p>
          <h1 className="text-3xl font-bold tracking-tight">
            Trainingsanalyse
          </h1>
          <p className="mt-2 text-sm text-slate-400">
            Trainingsabdeckung, Entwicklung und konkrete Ansatzpunkte
            für deinen Trainingsplan.
          </p>
        </div>

        <section className="mb-6 grid grid-cols-2 gap-3 sm:grid-cols-4">
          <div className="rounded-2xl border border-slate-800 bg-[#111923] p-4">
            <Dumbbell className="mb-3 text-[#38D9D0]" size={20} />
            <p className="text-2xl font-bold">{plan.length}</p>
            <p className="mt-1 text-xs text-slate-400">
              Trainingstage im Plan
            </p>
          </div>

          <div className="rounded-2xl border border-slate-800 bg-[#111923] p-4">
            <Activity className="mb-3 text-[#38D9D0]" size={20} />
            <p className="text-2xl font-bold">{totalPlannedSets}</p>
            <p className="mt-1 text-xs text-slate-400">
              Geplante Arbeitssätze
            </p>
          </div>

          <div className="rounded-2xl border border-slate-800 bg-[#111923] p-4">
            <CalendarDays className="mb-3 text-[#38D9D0]" size={20} />
            <p className="text-2xl font-bold">{lastSevenDays}</p>
            <p className="mt-1 text-xs text-slate-400">
              Trainingstage in 7 Tagen
            </p>
          </div>

          <div className="rounded-2xl border border-slate-800 bg-[#111923] p-4">
            <CheckCircle2 className="mb-3 text-[#38D9D0]" size={20} />
            <p className="text-2xl font-bold">
              {mappedExercises.length}/{coverageData.exerciseResults.length}
            </p>
            <p className="mt-1 text-xs text-slate-400">
              Übungen zugeordnet
            </p>
          </div>
        </section>

        <section className="mb-6 rounded-2xl border border-slate-800 bg-[#111923] p-4 sm:p-5">
          <div className="mb-4">
            <h2 className="text-xl font-semibold">
              Muskelgruppenanalyse
            </h2>
            <p className="mt-1 text-sm text-slate-400">
              Welche Muskeln dein aktueller Trainingsplan berücksichtigt.
            </p>
          </div>

          <div className="mb-4 flex flex-wrap gap-x-4 gap-y-2 text-xs text-slate-300">
            {(
              [
                ["good", "Im Plan berücksichtigt"],
                ["partial", "Gering berücksichtigt"],
                ["none", "Nicht berücksichtigt"],
                ["unknown", "Daten unvollständig"],
              ] as [MuscleStatus, string][]
            ).map(([status, label]) => (
              <span key={status} className="flex items-center gap-2">
                <StatusDot status={status} />
                {label}
              </span>
            ))}
          </div>

          <MuscleFigure coverage={coverage} />

          <div className="mt-4 rounded-xl border border-slate-800 bg-slate-950/50 p-3">
            <div className="flex items-start gap-2">
              <Info
                className="mt-0.5 shrink-0 text-[#38D9D0]"
                size={17}
              />
              <p className="text-xs leading-relaxed text-slate-400">
                Die Körpergrafik zeigt größere Muskelgruppen schematisch.
                Die genaue Bewertung einzelner Muskeln findest du in der
                aufklappbaren Liste darunter.
              </p>
            </div>
          </div>

          <div className="mt-5 space-y-2">
            {Object.entries(groupedMuscles).map(([group, items]) => {
              const isOpen = openGroups.includes(group);
              const groupStatus = getGroupStatus(items);

              return (
                <div
                  key={group}
                  className="overflow-hidden rounded-xl border border-slate-800 bg-slate-950/40"
                >
                  <button
                    type="button"
                    onClick={() => toggleGroup(group)}
                    className="flex w-full items-center justify-between gap-3 p-3 text-left"
                  >
                    <span className="flex min-w-0 items-center gap-3">
                      <StatusDot status={groupStatus} />
                      <span className="font-medium">{group}</span>
                      <span className="text-xs text-slate-500">
                        {items.length} Muskeln
                      </span>
                    </span>

                    {isOpen ? (
                      <ChevronUp size={18} className="text-slate-400" />
                    ) : (
                      <ChevronDown size={18} className="text-slate-400" />
                    )}
                  </button>

                  {isOpen && (
                    <div className="border-t border-slate-800 px-3 py-2">
                      {items.map((item) => {
                        const info = getMuscleInfo(item.id);
                        const colors = statusColor(item.status);

                        return (
                          <div
                            key={item.id}
                            className="flex flex-col gap-2 border-b border-slate-800/70 py-3 last:border-0 sm:flex-row sm:items-center sm:justify-between"
                          >
                            <div className="min-w-0">
                              <p className="text-sm font-medium">
                                {info?.name ?? item.id}
                              </p>
                              <p className="mt-1 text-xs text-slate-500">
                                Direkt: {item.direct} Sätze · Indirekt:{" "}
                                {item.indirect} Sätze
                              </p>
                            </div>

                            <span
                              className={`w-fit rounded-lg border px-2 py-1 text-xs ${colors.bg} ${colors.border} ${colors.text}`}
                            >
                              {statusLabel(item.status)}
                            </span>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>
              );
            })}
          </div>

          <div className="mt-4 rounded-xl border border-slate-800 bg-slate-950/50 p-3">
            <p className="text-xs leading-relaxed text-slate-400">
              <strong className="text-slate-300">Berechnung:</strong> Ein
              direkter Satz wird vollständig gezählt, ein indirekter Satz
              mit dem Faktor 0,5 berücksichtigt. Ab vier rechnerisch
              gewichteten Sätzen wird ein Muskel hier als „im Plan
              berücksichtigt“ angezeigt. Das ist eine interne
              Orientierungshilfe und keine wissenschaftlich festgelegte
              Mindestmenge oder Trainingsempfehlung.
            </p>
          </div>
        </section>

        <section className="mb-6 rounded-2xl border border-slate-800 bg-[#111923] p-4 sm:p-5">
          <h2 className="text-xl font-semibold">APEX Plan-Coach</h2>

          <p className="mt-1 text-sm text-slate-400">
            Hier werden mögliche Lücken erkannt und mehrere passende
            Übungsalternativen vorgeschlagen. Du kannst auswählen,
            welche Änderung in deinen Trainingsplan übernommen wird.
          </p>

          {plan.length === 0 ? (
            <div className="mt-4 rounded-xl border border-slate-800 bg-slate-950/40 p-3 text-sm text-slate-400">
              Erstelle zuerst einen Trainingsplan, damit APEX ihn
              bewerten kann.
            </div>
          ) : (
            <>
              {unknownExercises.length > 0 && (
                <div className="mt-4 flex gap-3 rounded-xl border border-amber-500/30 bg-amber-500/10 p-3">
                  <AlertTriangle
                    className="mt-0.5 shrink-0 text-amber-400"
                    size={19}
                  />

                  <div>
                    <p className="font-medium text-amber-300">
                      Bewertung teilweise unvollständig
                    </p>

                    <p className="mt-1 text-sm text-slate-300">
                      {unknownExercises.length} Übung(en) sind noch nicht
                      zugeordnet. Dadurch können einzelne Muskeln zu wenig
                      berücksichtigt erscheinen. Ordne diese Übungen zuerst
                      zu, damit die Vorschläge genauer werden.
                    </p>

                    <Link
                      href="/training/plan"
                      className="mt-3 inline-flex items-center gap-2 rounded-lg bg-amber-500 px-3 py-2 text-sm font-semibold text-slate-950 hover:bg-amber-400"
                    >
                      Übungen zuordnen
                    </Link>
                  </div>
                </div>
              )}

              <div className="mt-4 rounded-xl border border-slate-800 bg-slate-950/40 p-3">
                <div className="flex items-start gap-2">
                  <Lightbulb
                    className="mt-0.5 shrink-0 text-[#38D9D0]"
                    size={19}
                  />

                  <div>
                    <p className="font-medium text-slate-200">
                      Mögliche Übungsergänzungen
                    </p>

                    <p className="mt-1 text-sm text-slate-400">
                      Für jeden betroffenen Muskel werden mehrere Übungen
                      aus der Datenbank angezeigt. Zu jeder Übung kannst du
                      einen Trainingstag auswählen und die vorgeschlagene
                      Änderung direkt übernehmen.
                    </p>
                  </div>
                </div>
              </div>

              {suggestions.length === 0 ? (
                <div className="mt-3 rounded-xl border border-emerald-500/30 bg-emerald-500/10 p-3 text-sm text-emerald-300">
                  Für die erfassten Muskeln wurden aktuell keine weiteren
                  passenden Übungen gefunden. Das bedeutet nicht automatisch,
                  dass dein Trainingsplan optimal ist.
                </div>
              ) : (
                <div className="mt-3 space-y-3">
                  {suggestions.map((item) => (
                    <SuggestionCard
                      key={item.muscleId}
                      item={item}
                      colors={statusColor(item.status)}
                      plan={plan}
                      onApply={applyExerciseSuggestion}
                    />
                  ))}
                </div>
              )}

              <div className="mt-5 border-t border-slate-800 pt-4">
                <div className="flex items-start gap-2">
                  <Repeat2
                    className="mt-0.5 shrink-0 text-[#38D9D0]"
                    size={18}
                  />

                  <div>
                    <p className="font-medium text-slate-200">
                      Mögliche Übungs-Doppelungen
                    </p>

                    <p className="mt-1 text-xs text-slate-400">
                      Dieselbe Übung taucht in mehreren Trainingstagen auf.
                      Das ist nicht automatisch falsch, sollte aber bewusst
                      geplant sein.
                    </p>
                  </div>
                </div>

                {repeatedExercises.length === 0 ? (
                  <p className="mt-3 rounded-lg bg-slate-950/40 p-3 text-sm text-slate-400">
                    Keine identischen Übungen über mehrere Trainingstage
                    hinweg gefunden.
                  </p>
                ) : (
                  <div className="mt-3 space-y-2">
                    {repeatedExercises.map((item) => (
                      <div
                        key={item.name}
                        className="rounded-lg border border-slate-800 bg-slate-950/40 p-3"
                      >
                        <p className="text-sm font-medium">{item.name}</p>

                        <p className="mt-1 text-xs text-slate-400">
                          Vorkommen in: {item.days.join(", ")}
                        </p>

                        <p className="mt-2 text-xs text-slate-500">
                          Prüfe, ob die Wiederholung beabsichtigt ist und
                          zur gesamten Trainingsbelastung passt.
                        </p>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              <div className="mt-4 rounded-xl border border-slate-800 bg-slate-950/50 p-3">
                <p className="text-xs leading-relaxed text-slate-400">
                  <strong className="text-slate-300">Wichtig:</strong> Die
                  Vorschläge basieren auf den Muskelzuordnungen der
                  Übungsdatenbank. Sie berücksichtigen noch nicht vollständig
                  Trainingsziel, Bewegungsmuster, verfügbare Geräte,
                  Technik, Erholung oder individuelle Einschränkungen.
                  Die vorgeschlagenen Satz- und Wiederholungsbereiche sind
                  Orientierungshilfen. APEX fügt keine Änderungen ohne
                  deine Auswahl hinzu.
                </p>
              </div>

              <Link
                href="/training/plan"
                className="mt-4 inline-flex items-center gap-2 rounded-xl bg-[#38D9D0] px-4 py-3 text-sm font-semibold text-[#071012] transition hover:bg-[#6BE8E1]"
              >
                <Dumbbell size={17} />
                Trainingsplan bearbeiten
              </Link>
            </>
          )}
        </section>

        <section className="mb-6 rounded-2xl border border-slate-800 bg-[#111923] p-4 sm:p-5">
          <h2 className="text-xl font-semibold">Übungszuordnung</h2>

          <p className="mt-1 text-sm text-slate-400">
            Die Analyse verwendet die zentrale Übungsdatenbank und deine
            eigenen gespeicherten Zuordnungen.
          </p>

          {unknownExercises.length > 0 ? (
            <div className="mt-4 rounded-xl border border-amber-500/30 bg-amber-500/10 p-3">
              <div className="flex items-start gap-2">
                <AlertTriangle
                  className="mt-0.5 shrink-0 text-amber-400"
                  size={18}
                />

                <div>
                  <p className="font-medium text-amber-300">
                    Einige Übungen sind noch nicht zugeordnet.
                  </p>

                  <p className="mt-1 text-sm text-slate-300">
                    Für diese Übungen kann APEX nicht zuverlässig erkennen,
                    welche Muskeln beansprucht werden.
                  </p>
                </div>
              </div>

              <ul className="mt-3 space-y-1 text-sm text-slate-300">
                {unknownExercises.map((exercise, index) => (
                  <li key={`${exercise.name}-${index}`}>
                    • {exercise.name}
                  </li>
                ))}
              </ul>

              <Link
                href="/training/plan"
                className="mt-4 inline-flex items-center gap-2 rounded-lg bg-amber-500 px-3 py-2 text-sm font-semibold text-slate-950 transition hover:bg-amber-400"
              >
                Übungen im Trainingsplan zuordnen
              </Link>
            </div>
          ) : (
            <div className="mt-4 flex items-center gap-2 rounded-xl border border-emerald-500/30 bg-emerald-500/10 p-3 text-sm text-emerald-300">
              <CheckCircle2 size={18} />
              Alle Übungen im aktuellen Plan sind zugeordnet.
            </div>
          )}

          <div className="mt-4 space-y-2">
            {coverageData.exerciseResults.map((exercise, index) => (
              <div
                key={`${exercise.name}-${index}`}
                className="flex items-center justify-between gap-3 rounded-lg bg-slate-950/40 px-3 py-2"
              >
                <div className="min-w-0">
                  <p className="truncate text-sm font-medium">
                    {exercise.name}
                  </p>

                  <p className="text-xs text-slate-500">
                    {exercise.sets} geplante Sätze
                  </p>
                </div>

                <span
                  className={`shrink-0 text-xs ${
                    exercise.mapped
                      ? "text-emerald-400"
                      : "text-amber-400"
                  }`}
                >
                  {exercise.mapped ? "Zugeordnet" : "Offen"}
                </span>
              </div>
            ))}
          </div>
        </section>

        <section className="mb-6 rounded-2xl border border-slate-800 bg-[#111923] p-4 sm:p-5">
          <h2 className="text-xl font-semibold">Coach-Einschätzung</h2>

          <p className="mt-1 text-sm text-slate-400">
            Erste Hinweise aus der Struktur deines Trainingsplans.
          </p>

          <div className="mt-4 space-y-3">
            {plan.length === 0 ? (
              <div className="rounded-xl border border-slate-800 bg-slate-950/40 p-3 text-sm text-slate-400">
                Noch kein Trainingsplan vorhanden. Erstelle zuerst deine
                Trainingstage und Übungen.
              </div>
            ) : (
              <>
                {unknownExercises.length > 0 && (
                  <div className="flex gap-3 rounded-xl border border-amber-500/30 bg-amber-500/10 p-3">
                    <CircleHelp
                      className="mt-0.5 shrink-0 text-amber-400"
                      size={19}
                    />

                    <div>
                      <p className="font-medium text-amber-300">
                        Analyse noch nicht vollständig
                      </p>

                      <p className="mt-1 text-sm text-slate-300">
                        {unknownExercises.length} Übung(en) sind nicht
                        zugeordnet. Die Muskelabdeckung kann deshalb
                        unvollständig sein.
                      </p>
                    </div>
                  </div>
                )}

                {coverage.filter((item) => item.status === "none").length >
                  0 && (
                  <div className="flex gap-3 rounded-xl border border-red-500/30 bg-red-500/10 p-3">
                    <AlertTriangle
                      className="mt-0.5 shrink-0 text-red-400"
                      size={19}
                    />

                    <div>
                      <p className="font-medium text-red-300">
                        Einige Muskeln werden im Plan nicht direkt oder
                        indirekt erfasst
                      </p>

                      <p className="mt-1 text-sm text-slate-300">
                        Prüfe, ob diese Muskeln für deine Trainingsziele
                        relevant sind. Nicht jede Muskelunterteilung muss
                        zwingend eine eigene Übung erhalten.
                      </p>
                    </div>
                  </div>
                )}

                {coverage.filter((item) => item.status === "partial").length >
                  0 && (
                  <div className="flex gap-3 rounded-xl border border-amber-500/30 bg-amber-500/10 p-3">
                    <Info
                      className="mt-0.5 shrink-0 text-amber-400"
                      size={19}
                    />

                    <div>
                      <p className="font-medium text-amber-300">
                        Einige Muskeln sind nur gering berücksichtigt
                      </p>

                      <p className="mt-1 text-sm text-slate-300">
                        Schau dir die betroffenen Muskelgruppen an und
                        vergleiche sie mit deinen Trainingszielen und
                        deiner tatsächlichen Belastung.
                      </p>
                    </div>
                  </div>
                )}

                {coverage.every(
                  (item) =>
                    item.status === "good" ||
                    item.status === "unknown"
                ) && (
                  <div className="flex gap-3 rounded-xl border border-emerald-500/30 bg-emerald-500/10 p-3">
                    <CheckCircle2
                      className="mt-0.5 shrink-0 text-emerald-400"
                      size={19}
                    />

                    <div>
                      <p className="font-medium text-emerald-300">
                        Keine offensichtliche Lücke bei den erfassten
                        Muskeln
                      </p>

                      <p className="mt-1 text-sm text-slate-300">
                        Das bedeutet nicht automatisch, dass der Plan
                        optimal ist. Trainingsziel, Ausführung, Erholung
                        und tatsächliche Belastung müssen zusätzlich
                        berücksichtigt werden.
                      </p>
                    </div>
                  </div>
                )}
              </>
            )}

            <div className="rounded-xl border border-slate-800 bg-slate-950/40 p-3">
              <div className="flex items-start gap-2">
                <Info
                  className="mt-0.5 shrink-0 text-[#38D9D0]"
                  size={17}
                />

                <p className="text-xs leading-relaxed text-slate-400">
                  Eine hohe geplante Satzanzahl ist allein kein Beleg für
                  Übertraining. Dafür müssten unter anderem tatsächliche
                  Belastung, Erholung, Leistungsentwicklung und
                  längerfristige Beschwerden betrachtet werden. Diese
                  Analyse stellt keine medizinische oder diagnostische
                  Bewertung dar.
                </p>
              </div>
            </div>
          </div>
        </section>

        <section className="mb-6 rounded-2xl border border-slate-800 bg-[#111923] p-4 sm:p-5">
          <h2 className="text-xl font-semibold">Kraftentwicklung</h2>

          <p className="mt-1 text-sm text-slate-400">
            Entwicklung deiner dokumentierten Wiederholungen und Gewichte.
          </p>

          {exerciseNames.length === 0 ? (
            <div className="mt-4 rounded-xl border border-slate-800 bg-slate-950/40 p-4 text-sm text-slate-400">
              Noch keine gespeicherten Trainingsdaten vorhanden.
            </div>
          ) : (
            <>
              <label className="mt-4 block text-xs font-medium text-slate-400">
                Übung auswählen
              </label>

              <select
                value={selectedExercise}
                onChange={(event) =>
                  setSelectedExercise(event.target.value)
                }
                className="mt-2 w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-3 text-sm text-white outline-none focus:border-[#38D9D0]"
              >
                {exerciseNames.map((name) => (
                  <option key={name} value={name}>
                    {name}
                  </option>
                ))}
              </select>

              {chartPoints.length === 0 ? (
                <div className="mt-4 rounded-xl border border-slate-800 bg-slate-950/40 p-4 text-sm text-slate-400">
                  Für diese Übung liegen noch keine auswertbaren Sätze vor.
                </div>
              ) : (
                <div className="mt-4 space-y-3">
                  <LineChart
                    points={chartPoints}
                    valueKey="reps"
                    label="Durchschnittliche Wiederholungen pro Training"
                  />

                  <LineChart
                    points={chartPoints}
                    valueKey="weight"
                    label="Durchschnittliches Gewicht pro Training"
                  />

                  <div className="rounded-xl border border-slate-800 bg-slate-950/40 p-3">
                    <p className="mb-2 text-sm font-medium">
                      Letzte dokumentierte Einheiten
                    </p>

                    {[...chartPoints].reverse().map((point, index) => (
                      <div
                        key={`${point.date}-${index}`}
                        className="flex items-center justify-between gap-3 border-b border-slate-800/70 py-2 text-sm last:border-0"
                      >
                        <span className="text-slate-400">
                          {formatDate(point.date)}
                        </span>

                        <span className="text-right">
                          {point.reps > 0
                            ? `${point.reps.toFixed(1)} Wdh.`
                            : "–"}

                          <span className="ml-2 text-slate-400">
                            {formatWeight(point.weight)}
                          </span>
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </>
          )}
        </section>

        <section className="mb-6 rounded-2xl border border-slate-800 bg-[#111923] p-4 sm:p-5">
          <h2 className="text-xl font-semibold">
            Wissenschaftliche Einordnung
          </h2>

          <p className="mt-1 text-sm text-slate-400">
            Wissenschaftliche Erkenntnisse sollen später bei Empfehlungen
            berücksichtigt werden. Sie sind nicht automatisch auf jede
            Person und jede Trainingssituation übertragbar.
          </p>

          <div className="mt-4 space-y-3">
            <div className="rounded-xl border border-slate-800 bg-slate-950/40 p-3">
              <p className="text-sm font-semibold text-slate-200">
                ACSM – Resistance Training Guidelines (2026)
              </p>

              <p className="mt-1 text-xs leading-relaxed text-slate-400">
                Eine aktuelle Übersichtsarbeit zur Wirksamkeit verschiedener
                Krafttrainingsansätze. Die untersuchten Empfehlungen beziehen
                sich auf Erwachsene ab 18 Jahren und dürfen nicht einfach
                als konkrete Vorgaben auf Jugendliche übertragen werden.
              </p>

              <a
                href="https://pubmed.ncbi.nlm.nih.gov/41843416/"
                target="_blank"
                rel="noreferrer"
                className="mt-2 inline-block text-xs font-medium text-[#38D9D0] hover:underline"
              >
                Studie ansehen
              </a>
            </div>

            <div className="rounded-xl border border-slate-800 bg-slate-950/40 p-3">
              <p className="text-sm font-semibold text-slate-200">
                Umbrella Review (2024)
              </p>

              <p className="mt-1 text-xs leading-relaxed text-slate-400">
                Fasst mehrere systematische Übersichtsarbeiten zum
                Krafttraining zusammen. Auch hier ist bei der Übertragung
                auf Jugendliche Vorsicht geboten.
              </p>

              <a
                href="https://pmc.ncbi.nlm.nih.gov/articles/PMC10818109/"
                target="_blank"
                rel="noreferrer"
                className="mt-2 inline-block text-xs font-medium text-[#38D9D0] hover:underline"
              >
                Studie ansehen
              </a>
            </div>

            <div className="rounded-xl border border-slate-800 bg-slate-950/40 p-3">
              <p className="text-sm font-semibold text-slate-200">
                NSCA – Youth Resistance Training
              </p>

              <p className="mt-1 text-xs leading-relaxed text-slate-400">
                Positionspapier zu Krafttraining bei Kindern und Jugendlichen.
                Es betont unter anderem altersgerechte Betreuung,
                Technikqualität und eine angemessene Trainingsgestaltung.
              </p>

              <a
                href="https://www.nsca.com/contentassets/8e6e3b2b1f5a4d5a9f6b6f3a5e3b2f6d/youth_resistance_training_position_statement.pdf"
                target="_blank"
                rel="noreferrer"
                className="mt-2 inline-block text-xs font-medium text-[#38D9D0] hover:underline"
              >
                Positionspapier ansehen
              </a>
            </div>
          </div>
        </section>

        <div className="rounded-xl border border-slate-800 bg-slate-950/40 p-3">
          <div className="flex items-start gap-2">
            <Info
              className="mt-0.5 shrink-0 text-slate-500"
              size={16}
            />

            <p className="text-xs leading-relaxed text-slate-500">
              Die Muskelabdeckung basiert auf deinem aktuellen Trainingsplan,
              nicht ausschließlich auf den tatsächlich absolvierten Einheiten.
              Die Kraftentwicklung basiert auf deinen gespeicherten
              Trainingsprotokollen. Empfehlungen müssen diese beiden
              Datenquellen getrennt betrachten.
            </p>
          </div>
        </div>

        {latestLog && (
          <p className="mt-4 text-center text-xs text-slate-600">
            Letztes gespeichertes Training: {formatDate(latestLog.date)}
          </p>
        )}
      </div>
    </main>
  );
}
