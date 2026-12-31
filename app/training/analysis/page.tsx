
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
  Activity,
  Info,
  Save,
  ChevronDown,
  ChevronUp,
  BookOpen,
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

type Session = {
  logId: string;
  date: string;
  dayName: string;
  exercise: WorkoutExercise;
};

type MuscleId =
  | "chest"
  | "shoulders"
  | "triceps"
  | "biceps"
  | "forearms"
  | "abs"
  | "back"
  | "lowerBack"
  | "glutes"
  | "quads"
  | "hamstrings"
  | "calves";

type MuscleMapping = {
  primary: MuscleId[];
  secondary: MuscleId[];
};

type MappingStore = Record<string, MuscleMapping>;

type Coverage = {
  direct: number;
  indirect: number;
  score: number;
  status: "good" | "partial" | "none" | "unknown";
};

const LOG_KEY = "apex-workout-logs-v1";
const PLAN_KEY = "apex-training-plan-v1";
const MAPPING_KEY = "apex-exercise-muscle-map-v1";

const MUSCLES: { id: MuscleId; name: string; side: "front" | "back" }[] = [
  { id: "chest", name: "Brust", side: "front" },
  { id: "shoulders", name: "Schultern", side: "front" },
  { id: "triceps", name: "Trizeps", side: "back" },
  { id: "biceps", name: "Bizeps", side: "front" },
  { id: "forearms", name: "Unterarme", side: "front" },
  { id: "abs", name: "Bauch", side: "front" },
  { id: "back", name: "Rücken", side: "back" },
  { id: "lowerBack", name: "Unterer Rücken", side: "back" },
  { id: "glutes", name: "Gesäß", side: "back" },
  { id: "quads", name: "Oberschenkel vorne", side: "front" },
  { id: "hamstrings", name: "Oberschenkel hinten", side: "back" },
  { id: "calves", name: "Waden", side: "back" },
];

const MUSCLE_NAMES: Record<MuscleId, string> = {
  chest: "Brust",
  shoulders: "Schultern",
  triceps: "Trizeps",
  biceps: "Bizeps",
  forearms: "Unterarme",
  abs: "Bauch",
  back: "Rücken",
  lowerBack: "Unterer Rücken",
  glutes: "Gesäß",
  quads: "Oberschenkel vorne",
  hamstrings: "Oberschenkel hinten",
  calves: "Waden",
};

// Nur eindeutige, häufig verwendete Übungsnamen werden automatisch erkannt.
// Unbekannte Übungen müssen manuell zugeordnet werden.
const EXERCISE_LIBRARY: {
  names: string[];
  primary: MuscleId[];
  secondary: MuscleId[];
}[] = [
  {
    names: ["bankdrücken", "bench press", "brustpresse", "chest press"],
    primary: ["chest"],
    secondary: ["triceps", "shoulders"],
  },
  {
    names: ["schrägbankdrücken", "incline bench press"],
    primary: ["chest", "shoulders"],
    secondary: ["triceps"],
  },
  {
    names: ["liegestütze", "push ups", "push-up"],
    primary: ["chest"],
    secondary: ["triceps", "shoulders", "abs"],
  },
  {
    names: ["butterfly", "pec deck", "cable fly", "kabelzug fliegende"],
    primary: ["chest"],
    secondary: ["shoulders"],
  },
  {
    names: ["schulterdrücken", "shoulder press", "overhead press"],
    primary: ["shoulders"],
    secondary: ["triceps"],
  },
  {
    names: ["seitheben", "lateral raises"],
    primary: ["shoulders"],
    secondary: ["forearms"],
  },
  {
    names: ["frontheben", "front raises"],
    primary: ["shoulders"],
    secondary: [],
  },
  {
    names: ["face pulls", "face pull"],
    primary: ["shoulders", "back"],
    secondary: ["biceps"],
  },
  {
    names: ["latziehen", "lat pulldown", "klimmzüge", "pull ups", "chin ups"],
    primary: ["back"],
    secondary: ["biceps", "forearms"],
  },
  {
    names: ["rudern", "rowing", "kabelrudern", "langhantelrudern", "t-bar row"],
    primary: ["back"],
    secondary: ["biceps", "forearms", "lowerBack"],
  },
  {
    names: ["vorgebeugtes rudern", "bent over row"],
    primary: ["back"],
    secondary: ["biceps", "forearms", "lowerBack"],
  },
  {
    names: ["bizepscurls", "bizeps curls", "biceps curls", "hammercurls", "hammer curls"],
    primary: ["biceps"],
    secondary: ["forearms"],
  },
  {
    names: ["trizepsdrücken", "triceps pushdown", "kabeldrücken"],
    primary: ["triceps"],
    secondary: ["forearms"],
  },
  {
    names: ["dips"],
    primary: ["triceps", "chest"],
    secondary: ["shoulders"],
  },
  {
    names: ["kniebeugen", "squats", "beinpresse", "leg press"],
    primary: ["quads", "glutes"],
    secondary: ["hamstrings", "abs"],
  },
  {
    names: ["beinstrecker", "leg extension"],
    primary: ["quads"],
    secondary: [],
  },
  {
    names: ["beinbeuger", "leg curl", "lying leg curl", "seated leg curl"],
    primary: ["hamstrings"],
    secondary: ["calves"],
  },
  {
    names: ["rumänisches kreuzheben", "romanian deadlift", "rdl"],
    primary: ["hamstrings", "glutes"],
    secondary: ["lowerBack", "forearms"],
  },
  {
    names: ["kreuzheben", "deadlift"],
    primary: ["glutes", "hamstrings", "lowerBack"],
    secondary: ["back", "forearms", "quads"],
  },
  {
    names: ["wadenheben", "calf raises"],
    primary: ["calves"],
    secondary: [],
  },
  {
    names: ["crunches", "crunch", "sit ups", "sit-ups"],
    primary: ["abs"],
    secondary: [],
  },
  {
    names: ["plank", "unterarmstütz"],
    primary: ["abs"],
    secondary: ["shoulders"],
  },
  {
    names: ["hyperextensions", "rückenstrecker", "back extensions"],
    primary: ["lowerBack"],
    secondary: ["glutes", "hamstrings"],
  },
];

function normalizeName(name: string) {
  return name
    .toLowerCase()
    .trim()
    .replace(/[ä]/g, "ae")
    .replace(/[ö]/g, "oe")
    .replace(/[ü]/g, "ue")
    .replace(/ß/g, "ss")
    .replace(/[^a-z0-9 ]/g, " ")
    .replace(/\s+/g, " ");
}

function getAutomaticMapping(name: string): MuscleMapping | null {
  const normalized = normalizeName(name);

  const match = EXERCISE_LIBRARY.find((item) =>
    item.names.some((alias) => normalizeName(alias) === normalized)
  );

  if (!match) return null;

  return {
    primary: match.primary,
    secondary: match.secondary,
  };
}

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
  const padding =
    maxValue === minValue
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

function statusColor(status: Coverage["status"]) {
  if (status === "good") return "#22C55E";
  if (status === "partial") return "#EAB308";
  if (status === "none") return "#EF4444";
  return "#64748B";
}

function statusText(status: Coverage["status"]) {
  if (status === "good") return "Gut abgedeckt";
  if (status === "partial") return "Teilweise abgedeckt";
  if (status === "none") return "Kaum / nicht abgedeckt";
  return "Keine ausreichenden Daten";
}

function MuscleFigure({
  coverage,
  side,
}: {
  coverage: Record<MuscleId, Coverage>;
  side: "front" | "back";
}) {
  const groups = MUSCLES.filter((muscle) => muscle.side === side);

  const positions: Record<
    MuscleId,
    { x: number; y: number; rx: number; ry: number }
  > = {
    chest: { x: 90, y: 76, rx: 25, ry: 13 },
    shoulders: { x: 55, y: 60, rx: 13, ry: 13 },
    triceps: { x: 125, y: 89, rx: 10, ry: 19 },
    biceps: { x: 55, y: 89, rx: 10, ry: 19 },
    forearms: { x: 43, y: 128, rx: 8, ry: 23 },
    abs: { x: 90, y: 119, rx: 19, ry: 28 },
    back: { x: 90, y: 88, rx: 28, ry: 23 },
    lowerBack: { x: 90, y: 132, rx: 19, ry: 12 },
    glutes: { x: 90, y: 170, rx: 26, ry: 16 },
    quads: { x: 76, y: 213, rx: 12, ry: 31 },
    hamstrings: { x: 76, y: 213, rx: 12, ry: 31 },
    calves: { x: 76, y: 275, rx: 9, ry: 24 },
  };

  return (
    <svg viewBox="0 0 180 325" className="mx-auto h-[280px] w-full">
      <g fill="#263441" stroke="#526273" strokeWidth="1.5">
        <circle cx="90" cy="24" r="17" />
        <path d="M75 43 Q90 38 105 43 L119 55 L113 145 Q105 157 90 157 Q75 157 67 145 L61 55 Z" />
        <path d="M65 53 L48 61 L30 128 L39 132 L61 82 L69 76 Z" />
        <path d="M115 53 L132 61 L150 128 L141 132 L119 82 L111 76 Z" />
        <path d="M70 147 L64 189 L61 247 L72 247 L84 187 L90 157 Z" />
        <path d="M110 147 L116 189 L119 247 L108 247 L96 187 L90 157 Z" />
        <path d="M64 246 L61 298 L74 298 L83 247 Z" />
        <path d="M116 246 L119 298 L106 298 L97 247 Z" />
      </g>

      {groups.map((muscle) => {
        const p = positions[muscle.id];
        const color = statusColor(coverage[muscle.id].status);

        if (muscle.id === "shoulders") {
          return (
            <g key={muscle.id}>
              <ellipse cx="57" cy="60" rx="13" ry="12" fill={color} opacity=".9" />
              <ellipse cx="123" cy="60" rx="13" ry="12" fill={color} opacity=".9" />
            </g>
          );
        }

        if (muscle.id === "biceps" || muscle.id === "triceps") {
          const x = muscle.id === "biceps" ? 55 : 125;
          return (
            <g key={muscle.id}>
              <ellipse cx={x} cy="91" rx="9" ry="18" fill={color} opacity=".9" />
              <ellipse cx={180 - x} cy="91" rx="9" ry="18" fill={color} opacity=".9" />
            </g>
          );
        }

        if (muscle.id === "forearms") {
          return (
            <g key={muscle.id}>
              <ellipse cx="43" cy="127" rx="7" ry="22" fill={color} opacity=".9" />
              <ellipse cx="137" cy="127" rx="7" ry="22" fill={color} opacity=".9" />
            </g>
          );
        }

        if (muscle.id === "quads" || muscle.id === "hamstrings") {
          return (
            <g key={muscle.id}>
              <ellipse cx="77" cy="211" rx="11" ry="29" fill={color} opacity=".9" />
              <ellipse cx="103" cy="211" rx="11" ry="29" fill={color} opacity=".9" />
            </g>
          );
        }

        if (muscle.id === "calves") {
          return (
            <g key={muscle.id}>
              <ellipse cx="72" cy="273" rx="8" ry="22" fill={color} opacity=".9" />
              <ellipse cx="108" cy="273" rx="8" ry="22" fill={color} opacity=".9" />
            </g>
          );
        }

        return (
          <ellipse
            key={muscle.id}
            cx={p.x}
            cy={p.y}
            rx={p.rx}
            ry={p.ry}
            fill={color}
            opacity=".9"
          />
        );
      })}
    </svg>
  );
}

function createEmptyCoverage(): Record<MuscleId, Coverage> {
  return Object.fromEntries(
    MUSCLES.map((muscle) => [
      muscle.id,
      {
        direct: 0,
        indirect: 0,
        score: 0,
        status: "unknown",
      },
    ])
  ) as Record<MuscleId, Coverage>;
}

function calculateCoverage(
  days: TrainingDay[],
  mappings: MappingStore
): Record<MuscleId, Coverage> {
  const result = createEmptyCoverage();
  const allExercises = days.flatMap((day) => day.exercises);

  if (allExercises.length === 0) return result;

  const hasUnmapped = allExercises.some(
    (exercise) =>
      !mappings[exercise.id] &&
      !getAutomaticMapping(exercise.name)
  );

  allExercises.forEach((exercise) => {
    const mapping =
      mappings[exercise.id] || getAutomaticMapping(exercise.name);

    if (!mapping) return;

    const sets = Math.max(0, Number(exercise.sets) || 0);

    mapping.primary.forEach((muscle) => {
      result[muscle].direct += sets;
    });

    mapping.secondary.forEach((muscle) => {
      result[muscle].indirect += sets;
    });
  });

  MUSCLES.forEach((muscle) => {
    const item = result[muscle.id];
    item.score = item.direct + item.indirect * 0.5;

    if (item.direct === 0 && item.indirect === 0) {
      item.status = hasUnmapped ? "unknown" : "none";
    } else if (item.direct >= 4) {
      item.status = "good";
    } else {
      item.status = "partial";
    }
  });

  return result;
}

function getAutomaticOrSavedMapping(
  exercise: TrainingExercise,
  mappings: MappingStore
) {
  return mappings[exercise.id] || getAutomaticMapping(exercise.name);
}

export default function AnalysisPage() {
  const [logs, setLogs] = useState<WorkoutLog[]>([]);
  const [days, setDays] = useState<TrainingDay[]>([]);
  const [mappings, setMappings] = useState<MappingStore>({});
  const [selectedId, setSelectedId] = useState("");
  const [loaded, setLoaded] = useState(false);
  const [showMapping, setShowMapping] = useState(false);
  const [showResearch, setShowResearch] = useState(false);
  const [editingMapping, setEditingMapping] = useState<string | null>(null);
  const [mappingDraft, setMappingDraft] = useState<MuscleMapping>({
    primary: [],
    secondary: [],
  });
  const [mappingSaved, setMappingSaved] = useState(false);

  useEffect(() => {
    try {
      const savedLogs = localStorage.getItem(LOG_KEY);
      const savedPlan = localStorage.getItem(PLAN_KEY);
      const savedMappings = localStorage.getItem(MAPPING_KEY);

      if (savedLogs) {
        const parsed = JSON.parse(savedLogs);
        if (Array.isArray(parsed)) setLogs(parsed);
      }

      if (savedPlan) {
        const parsed = JSON.parse(savedPlan);
        if (Array.isArray(parsed)) setDays(parsed);
      }

      if (savedMappings) {
        const parsed = JSON.parse(savedMappings);
        if (parsed && typeof parsed === "object") {
          setMappings(parsed);
        }
      }
    } catch {
      console.error("Analysedaten konnten nicht geladen werden.");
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

  const coverage = useMemo(
    () => calculateCoverage(days, mappings),
    [days, mappings]
  );

  const allPlanExercises = days.flatMap((day) =>
    day.exercises.map((exercise) => ({
      ...exercise,
      dayName: day.name,
    }))
  );

  const unmappedExercises = allPlanExercises.filter(
    (exercise) =>
      !mappings[exercise.id] &&
      !getAutomaticMapping(exercise.name)
  );

  const mappedCount = allPlanExercises.length - unmappedExercises.length;

  const weeklyFrequency = useMemo(() => {
    const dates = new Set(logs.map((log) => log.date));
    return dates.size;
  }, [logs]);

  const lowCoverage = MUSCLES.filter(
    (muscle) =>
      coverage[muscle.id].status === "none" ||
      coverage[muscle.id].status === "unknown"
  );

  const partialCoverage = MUSCLES.filter(
    (muscle) => coverage[muscle.id].status === "partial"
  );

  function openMapping(exercise: TrainingExercise) {
    const current =
      getAutomaticOrSavedMapping(exercise, mappings) || {
        primary: [],
        secondary: [],
      };

    setMappingDraft({
      primary: [...current.primary],
      secondary: [...current.secondary],
    });

    setEditingMapping(exercise.id);
  }

  function toggleMuscle(type: "primary" | "secondary", muscle: MuscleId) {
    setMappingDraft((old) => {
      const current = old[type];
      const next = current.includes(muscle)
        ? current.filter((item) => item !== muscle)
        : [...current, muscle];

      if (type === "primary") {
        return {
          primary: next,
          secondary: old.secondary.filter((item) => !next.includes(item)),
        };
      }

      return {
        primary: old.primary.filter((item) => !next.includes(item)),
        secondary: next,
      };
    });
  }

  function saveMapping(exerciseId: string) {
    if (mappingDraft.primary.length === 0) {
      alert("Bitte wähle mindestens eine Hauptmuskelgruppe aus.");
      return;
    }

    const next = {
      ...mappings,
      [exerciseId]: mappingDraft,
    };

    setMappings(next);

    try {
      localStorage.setItem(MAPPING_KEY, JSON.stringify(next));
      setMappingSaved(true);
      window.setTimeout(() => setMappingSaved(false), 2000);
    } catch {
      alert("Die Zuordnung konnte nicht gespeichert werden.");
    }

    setEditingMapping(null);
  }

  if (!loaded) {
    return (
      <main className="min-h-screen bg-[#090D12] p-6 text-white">
        Laden...
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-[#090D12] px-4 py-6 text-[#EDF5F7]">
      <div className="mx-auto max-w-4xl space-y-8">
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
            Trainingsverlauf, Muskelabdeckung und datenbasierte Hinweise zu
            deiner Trainingsstruktur.
          </p>
        </header>

        {days.length > 0 && (
          <>
            <section className="space-y-4 rounded-2xl border border-white/10 bg-[#111923] p-4">
              <div>
                <div className="flex items-center gap-2 text-[#38D9D0]">
                  <Activity size={20} />
                  <h2 className="text-xl font-semibold">
                    Muskelgruppen-Analyse
                  </h2>
                </div>
                <p className="mt-2 text-sm text-[#8B9AA7]">
                  Diese Übersicht zeigt, welche Muskelgruppen durch deinen
                  aktuellen Trainingsplan direkt oder unterstützend
                  beansprucht werden.
                </p>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="rounded-xl bg-[#090D12] p-3">
                  <p className="text-xs text-[#8B9AA7]">Vorderansicht</p>
                  <MuscleFigure coverage={coverage} side="front" />
                </div>
                <div className="rounded-xl bg-[#090D12] p-3">
                  <p className="text-xs text-[#8B9AA7]">Rückansicht</p>
                  <MuscleFigure coverage={coverage} side="back" />
                </div>
              </div>

              <div className="flex flex-wrap gap-3 text-xs">
                {[
                  ["#22C55E", "Gut abgedeckt"],
                  ["#EAB308", "Teilweise"],
                  ["#EF4444", "Kaum / nicht"],
                  ["#64748B", "Unklar"],
                ].map(([color, label]) => (
                  <div key={label} className="flex items-center gap-2">
                    <span
                      className="h-3 w-3 rounded-full"
                      style={{ backgroundColor: color }}
                    />
                    {label}
                  </div>
                ))}
              </div>

              <div className="space-y-2">
                {MUSCLES.map((muscle) => {
                  const item = coverage[muscle.id];

                  return (
                    <div
                      key={muscle.id}
                      className="flex items-center justify-between gap-3 rounded-xl bg-[#090D12] px-3 py-2"
                    >
                      <div>
                        <p className="text-sm font-semibold">
                          {muscle.name}
                        </p>
                        <p className="text-xs text-[#8B9AA7]">
                          {item.direct} direkte · {item.indirect} indirekte
                          Sätze pro Plan-Durchlauf
                        </p>
                      </div>
                      <span
                        className="whitespace-nowrap rounded-full px-2 py-1 text-[10px] font-bold"
                        style={{
                          color: statusColor(item.status),
                          backgroundColor: `${statusColor(item.status)}18`,
                        }}
                      >
                        {statusText(item.status)}
                      </span>
                    </div>
                  );
                })}
              </div>

              <div className="rounded-xl border border-white/10 bg-[#090D12] p-3">
                <div className="flex items-start gap-2">
                  <Info size={17} className="mt-0.5 shrink-0 text-[#38D9D0]" />
                  <p className="text-xs leading-5 text-[#8B9AA7]">
                    Die Einordnung ist eine vereinfachte Plan-Auswertung.
                    Direkte Sätze zählen vollständig, unterstützende Sätze
                    werden mit dem Faktor 0,5 berücksichtigt. Die
                    Farbschwellen sind eine technische Orientierung von APEX,
                    keine wissenschaftlich festgelegten Grenzwerte. Sie
                    sagen nichts über die tatsächliche Ausführungsqualität
                    oder individuelle Belastbarkeit aus.
                  </p>
                </div>
              </div>
            </section>

            <section className="space-y-4 rounded-2xl border border-white/10 bg-[#111923] p-4">
              <div className="flex items-center justify-between gap-3">
                <div>
                  <h2 className="text-xl font-semibold">
                    Übungszuordnung
                  </h2>
                  <p className="mt-1 text-xs text-[#8B9AA7]">
                    {mappedCount} von {allPlanExercises.length} Übungen
                    zugeordnet
                  </p>
                </div>
                <button
                  onClick={() => setShowMapping((old) => !old)}
                  className="rounded-lg border border-white/10 p-2 text-[#38D9D0]"
                  aria-label="Übungszuordnung öffnen"
                >
                  {showMapping ? (
                    <ChevronUp size={19} />
                  ) : (
                    <ChevronDown size={19} />
                  )}
                </button>
              </div>

              {showMapping && (
                <div className="space-y-3">
                  {allPlanExercises.map((exercise) => {
                    const mapping = getAutomaticOrSavedMapping(
                      exercise,
                      mappings
                    );

                    return (
                      <div
                        key={exercise.id}
                        className="rounded-xl bg-[#090D12] p-3"
                      >
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <div>
                            <p className="font-semibold">{exercise.name}</p>
                            <p className="text-xs text-[#8B9AA7]">
                              {exercise.dayName} · {exercise.sets} Sätze
                            </p>
                          </div>
                          <button
                            onClick={() => openMapping(exercise)}
                            className="rounded-lg border border-[#38D9D0]/40 px-3 py-2 text-xs font-semibold text-[#38D9D0]"
                          >
                            {mappings[exercise.id] ? "Bearbeiten" : mapping ? "Prüfen" : "Zuordnen"}
                          </button>
                        </div>

                        {mapping ? (
                          <div className="mt-2 space-y-1 text-xs text-[#8B9AA7]">
                            <p>
                              Hauptmuskeln:{" "}
                              {mapping.primary.map((id) => MUSCLE_NAMES[id]).join(", ")}
                            </p>
                            <p>
                              Unterstützung:{" "}
                              {mapping.secondary.length > 0
                                ? mapping.secondary.map((id) => MUSCLE_NAMES[id]).join(", ")
                                : "Keine eingetragen"}
                            </p>
                          </div>
                        ) : (
                          <p className="mt-2 text-xs text-amber-400">
                            Noch nicht zugeordnet – APEX nimmt keine automatische
                            Vermutung vor.
                          </p>
                        )}

                        {editingMapping === exercise.id && (
                          <div className="mt-4 space-y-4 border-t border-white/10 pt-4">
                            <div>
                              <p className="mb-2 text-sm font-semibold text-[#38D9D0]">
                                Hauptmuskelgruppen
                              </p>
                              <p className="mb-2 text-xs text-[#8B9AA7]">
                                Diese Muskeln werden bei der Übung hauptsächlich
                                beansprucht.
                              </p>
                              <div className="grid grid-cols-2 gap-2">
                                {MUSCLES.map((muscle) => (
                                  <label
                                    key={muscle.id}
                                    className="flex items-center gap-2 rounded-lg bg-[#111923] p-2 text-xs"
                                  >
                                    <input
                                      type="checkbox"
                                      checked={mappingDraft.primary.includes(muscle.id)}
                                      onChange={() => toggleMuscle("primary", muscle.id)}
                                      className="accent-[#38D9D0]"
                                    />
                                    {muscle.name}
                                  </label>
                                ))}
                              </div>
                            </div>

                            <div>
                              <p className="mb-2 text-sm font-semibold text-[#38D9D0]">
                                Unterstützende Muskelgruppen
                              </p>
                              <div className="grid grid-cols-2 gap-2">
                                {MUSCLES.map((muscle) => (
                                  <label
                                    key={muscle.id}
                                    className="flex items-center gap-2 rounded-lg bg-[#111923] p-2 text-xs"
                                  >
                                    <input
                                      type="checkbox"
                                      checked={mappingDraft.secondary.includes(muscle.id)}
                                      onChange={() => toggleMuscle("secondary", muscle.id)}
                                      className="accent-[#38D9D0]"
                                    />
                                    {muscle.name}
                                  </label>
                                ))}
                              </div>
                            </div>

                            <div className="flex flex-wrap gap-2">
                              <button
                                onClick={() => saveMapping(exercise.id)}
                                className="inline-flex items-center gap-2 rounded-xl bg-[#38D9D0] px-4 py-2.5 text-sm font-bold text-[#090D12]"
                              >
                                <Save size={16} />
                                Zuordnung speichern
                              </button>
                              <button
                                onClick={() => setEditingMapping(null)}
                                className="rounded-xl border border-white/10 px-4 py-2.5 text-sm text-[#8B9AA7]"
                              >
                                Abbrechen
                              </button>
                            </div>
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              )}

              {mappingSaved && (
                <p className="text-xs font-semibold text-[#38D9D0]">
                  Zuordnung gespeichert.
                </p>
              )}
            </section>

            <section className="space-y-3 rounded-2xl border border-white/10 bg-[#111923] p-4">
              <div className="flex items-center gap-2">
                <Target size={20} className="text-[#38D9D0]" />
                <h2 className="text-xl font-semibold">APEX Coach</h2>
              </div>

              <p className="text-xs text-[#8B9AA7]">
                Automatische Hinweise aus deinem Plan und deinen
                gespeicherten Trainingseinheiten. Vorschläge verändern
                deinen Trainingsplan nicht.
              </p>

              {unmappedExercises.length > 0 && (
                <div className="rounded-xl border border-amber-500/30 bg-amber-500/10 p-3">
                  <p className="font-semibold text-amber-400">
                    {unmappedExercises.length} Übung(en) brauchen eine Zuordnung
                  </p>
                  <p className="mt-1 text-xs leading-5 text-[#8B9AA7]">
                    Ohne diese Angaben ist die Muskelgruppen-Auswertung
                    unvollständig. Öffne die Übungszuordnung und lege die
                    Haupt- und unterstützenden Muskeln fest.
                  </p>
                  <button
                    onClick={() => setShowMapping(true)}
                    className="mt-2 text-xs font-bold text-amber-400 underline"
                  >
                    Zuordnung öffnen
                  </button>
                </div>
              )}

              {lowCoverage.length > 0 && (
                <div className="rounded-xl border border-red-500/30 bg-red-500/10 p-3">
                  <p className="font-semibold text-red-400">
                    Wenig oder keine erkennbare Abdeckung
                  </p>
                  <p className="mt-1 text-sm text-[#EDF5F7]">
                    {lowCoverage
                      .filter((muscle) => coverage[muscle.id].status === "none")
                      .map((muscle) => muscle.name)
                      .join(", ") || "Noch nicht sicher beurteilbar"}
                  </p>
                  <p className="mt-2 text-xs leading-5 text-[#8B9AA7]">
                    Das ist ein Hinweis zur aktuellen Planstruktur und nicht
                    automatisch ein Fehler. Ob eine Muskelgruppe ergänzt
                    werden sollte, hängt unter anderem von deinen Zielen,
                    anderen Sportarten und deiner Belastbarkeit ab.
                  </p>
                </div>
              )}

              {partialCoverage.length > 0 && (
                <div className="rounded-xl border border-yellow-500/30 bg-yellow-500/10 p-3">
                  <p className="font-semibold text-yellow-400">
                    Teilweise Abdeckung
                  </p>
                  <p className="mt-1 text-sm">
                    {partialCoverage.map((muscle) => muscle.name).join(", ")}
                  </p>
                  <p className="mt-1 text-xs leading-5 text-[#8B9AA7]">
                    Diese Muskelgruppen erhalten direkte oder unterstützende
                    Reize, erreichen aber nicht die interne APEX-Schwelle
                    für eine grüne Markierung.
                  </p>
                </div>
              )}

              {allPlanExercises.length === 0 && (
                <p className="text-sm text-[#8B9AA7]">
                  Dein Trainingsplan enthält noch keine Übungen.
                </p>
              )}

              <div className="rounded-xl bg-[#090D12] p-3">
                <p className="text-sm font-semibold">Trainingshäufigkeit</p>
                <p className="mt-1 text-2xl font-bold text-[#38D9D0]">
                  {weeklyFrequency}
                </p>
                <p className="text-xs text-[#8B9AA7]">
                  Unterschiedliche Trainingstage mit gespeicherten Einheiten
                  insgesamt
                </p>
              </div>

              <p className="text-xs leading-5 text-[#8B9AA7]">
                APEX bewertet hier zunächst die eingetragenen Plan-Sätze.
                Die Häufigkeit wird aus deinen gespeicherten Trainingstagen
                abgeleitet. Eine echte Wochenverteilung und Erholungsanalyse
                benötigt mehr zeitliche Daten.
              </p>
            </section>
          </>
        )}

        <section className="space-y-3 rounded-2xl border border-white/10 bg-[#111923] p-4">
          <button
            onClick={() => setShowResearch((old) => !old)}
            className="flex w-full items-center justify-between gap-3 text-left"
          >
            <div className="flex items-center gap-2">
              <BookOpen size={20} className="text-[#38D9D0]" />
              <h2 className="text-lg font-semibold">
                Wissenschaftliche Grundlage
              </h2>
            </div>
            {showResearch ? (
              <ChevronUp size={18} />
            ) : (
              <ChevronDown size={18} />
            )}
          </button>

          {showResearch && (
            <div className="space-y-4 text-sm">
              <div className="rounded-xl bg-[#090D12] p-3">
                <p className="font-semibold">
                  NSCA – Youth Resistance Training Position Statement
                </p>
                <p className="mt-1 text-xs leading-5 text-[#8B9AA7]">
                  Die Leitlinie beschreibt, dass fachgerecht geplantes und
                  beaufsichtigtes Krafttraining für Jugendliche sinnvoll
                  gestaltet werden kann. Technik, altersgerechte Gestaltung
                  und qualifizierte Betreuung sind dabei zentrale Punkte.
                </p>
                <a
                  href="https://www.nsca.com/globalassets/about/position-statements/position_stand_youth_resistance_training---2009.pdf"
                  target="_blank"
                  rel="noreferrer"
                  className="mt-2 inline-block text-xs font-semibold text-[#38D9D0] underline"
                >
                  NSCA-Leitlinie öffnen
                </a>
              </div>

              <div className="rounded-xl bg-[#090D12] p-3">
                <p className="font-semibold">
                  ACSM – Übersichtsarbeit 2026
                </p>
                <p className="mt-1 text-xs leading-5 text-[#8B9AA7]">
                  Diese Übersichtsarbeit fasst 137 systematische Reviews mit
                  mehr als 30.000 Teilnehmenden zusammen. Sie untersucht
                  unter anderem Trainingsvolumen, Häufigkeit und Kraftentwicklung.
                  Wichtig: Die untersuchten Personen waren gesunde Erwachsene
                  ab 18 Jahren. Konkrete Mengenangaben daraus werden deshalb
                  nicht als persönliche Vorgabe für jüngere Trainierende
                  verwendet.
                </p>
                <a
                  href="https://pubmed.ncbi.nlm.nih.gov/41843416/"
                  target="_blank"
                  rel="noreferrer"
                  className="mt-2 inline-block text-xs font-semibold text-[#38D9D0] underline"
                >
                  Studie bei PubMed öffnen
                </a>
              </div>

              <div className="rounded-xl bg-[#090D12] p-3">
                <p className="font-semibold">
                  Umbrella Review – Journal of Sport and Health Science (2024)
                </p>
                <p className="mt-1 text-xs leading-5 text-[#8B9AA7]">
                  Diese Übersichtsarbeit bündelt 44 systematische Reviews
                  und Meta-Analysen zum Krafttraining bei Erwachsenen. Sie
                  zeigt unter anderem, dass Trainingsvolumen und weitere
                  Trainingsvariablen die Anpassungen beeinflussen können.
                  Auch diese Ergebnisse sind nicht automatisch auf Jugendliche
                  übertragbar.
                </p>
                <a
                  href="https://pmc.ncbi.nlm.nih.gov/articles/PMC10818109/"
                  target="_blank"
                  rel="noreferrer"
                  className="mt-2 inline-block text-xs font-semibold text-[#38D9D0] underline"
                >
                  Übersichtsarbeit öffnen
                </a>
              </div>

              <p className="text-xs leading-5 text-[#8B9AA7]">
                Die Studien dienen als Hintergrundwissen. Die aktuelle
                Muskelkarte selbst ist eine regelbasierte Auswertung deiner
                Eingaben und keine wissenschaftlich validierte Diagnose.
                APEX behauptet nicht, dass eine bestimmte Satzanzahl für
                jede Person optimal ist.
              </p>
            </div>
          )}
        </section>

        {exerciseOptions.length === 0 ? (
          <div className="rounded-2xl border border-white/10 bg-[#111923] p-6 text-center">
            <Dumbbell size={32} className="mx-auto mb-3 text-[#38D9D0]" />
            <h2 className="font-semibold">Noch keine Trainingsdaten</h2>
            <p className="mt-2 text-sm text-[#8B9AA7]">
              Speichere zuerst eine Trainingseinheit, damit APEX deine
              Leistungsentwicklung darstellen kann.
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
