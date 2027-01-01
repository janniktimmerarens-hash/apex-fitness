
"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  CalendarDays,
  Dumbbell,
  Plus,
  Save,
  Trash2,
  Pencil,
  X,
  Check,
  TrendingUp,
  Minus,
  AlertCircle,
  Activity,
  ChevronDown,
  ChevronUp,
} from "lucide-react";

import ExerciseMuscleEditor from "../../../components/ExerciseMuscleEditor";
import {
  findExerciseAnywhere,
} from "../../../lib/exercise-lookup";
import {
  getMuscleInfo,
  type ExerciseDefinition,
} from "../../../lib/exercise-database";

type Exercise = {
  id: string;
  name: string;
  sets: number;
  reps: string;
  weights: (number | null)[];
};

type TrainingDay = {
  id: string;
  name: string;
  exercises: Exercise[];
};

type EditValues = {
  name: string;
  sets: string;
  reps: string;
  weights: string;
};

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

type ProgressStatus = "increase" | "keep" | "unknown";

type PendingExercise = {
  dayId: string;
  exerciseId?: string;
  name: string;
  sets: number;
  reps: string;
  weights: (number | null)[];
};

const STORAGE_KEY = "apex-training-plan-v1";
const LOG_KEY = "apex-workout-logs-v1";

function parseWeights(
  text: string,
  sets: number
): (number | null)[] | null {
  if (!text.trim()) {
    return Array(sets).fill(null);
  }

  const values = text.split(",").map((value) => value.trim());

  if (values.length !== sets || values.some((value) => value === "")) {
    return null;
  }

  const weights = values.map((value) => Number(value));

  if (weights.some((weight) => !Number.isFinite(weight))) {
    return null;
  }

  return weights;
}

function formatWeight(weight: number | null | undefined) {
  if (weight == null) return "Kein Gewicht";
  if (weight < 0) return `${Math.abs(weight)} kg Unterstützung`;
  if (weight === 0) return "0 kg";

  return `+${weight} kg`;
}

function getLatestExerciseLog(
  exerciseId: string,
  logs: WorkoutLog[]
): WorkoutExercise | null {
  const sortedLogs = [...logs].sort((a, b) =>
    b.date.localeCompare(a.date)
  );

  for (const log of sortedLogs) {
    const exercise = log.exercises.find(
      (item) => item.exerciseId === exerciseId
    );

    if (exercise) return exercise;
  }

  return null;
}

function getProgressStatus(
  exercise: WorkoutExercise | null
): ProgressStatus {
  if (!exercise || exercise.sets.length === 0) {
    return "unknown";
  }

  const hasMissingValues = exercise.sets.some(
    (set) =>
      set.actualReps.trim() === "" ||
      set.targetReps.trim() === "" ||
      !Number.isFinite(Number(set.actualReps)) ||
      !Number.isFinite(Number(set.targetReps))
  );

  if (hasMissingValues) return "unknown";

  const allTargetsReached = exercise.sets.every(
    (set) => Number(set.actualReps) >= Number(set.targetReps)
  );

  return allTargetsReached ? "increase" : "keep";
}

function ProgressBadge({ status }: { status: ProgressStatus }) {
  if (status === "increase") {
    return (
      <span className="inline-flex items-center gap-1 rounded-full border border-green-500/30 bg-green-500/10 px-3 py-1 text-xs font-semibold text-green-400">
        <TrendingUp size={13} />
        Steigern
      </span>
    );
  }

  if (status === "keep") {
    return (
      <span className="inline-flex items-center gap-1 rounded-full border border-red-500/30 bg-red-500/10 px-3 py-1 text-xs font-semibold text-red-400">
        <Minus size={13} />
        Beibehalten
      </span>
    );
  }

  return (
    <span className="inline-flex items-center gap-1 rounded-full border border-white/10 bg-white/5 px-3 py-1 text-xs font-semibold text-apex-muted">
      <AlertCircle size={13} />
      Keine Bewertung
    </span>
  );
}

function MuscleSummary({
  exercise,
}: {
  exercise: ExerciseDefinition | null;
}) {
  if (!exercise) {
    return (
      <div className="mt-3 rounded-xl border border-yellow-500/20 bg-yellow-500/5 p-3">
        <p className="text-xs font-semibold text-yellow-400">
          <AlertCircle size={14} className="mr-1 inline" />
          Keine Muskelzuordnung vorhanden
        </p>
        <p className="mt-1 text-xs text-apex-muted">
          Bitte ordne dieser Übung ihre Haupt- und Nebenmuskeln zu.
        </p>
      </div>
    );
  }

  const primary = exercise.primaryMuscles
    .map((id) => getMuscleInfo(id)?.name)
    .filter(Boolean);

  const secondary = exercise.secondaryMuscles
    .map((id) => getMuscleInfo(id)?.name)
    .filter(Boolean);

  return (
    <div className="mt-3 grid gap-2 sm:grid-cols-2">
      <div className="rounded-xl border border-apex-aqua/20 bg-apex-aqua/5 p-3">
        <p className="mb-1 text-[11px] font-bold uppercase tracking-wider text-apex-aqua">
          Hauptmuskeln
        </p>
        <p className="text-xs leading-5 text-apex-text">
          {primary.length > 0 ? primary.join(", ") : "Keine Angaben"}
        </p>
      </div>

      <div className="rounded-xl border border-apex-line bg-apex-panel/60 p-3">
        <p className="mb-1 text-[11px] font-bold uppercase tracking-wider text-apex-muted">
          Nebenmuskeln
        </p>
        <p className="text-xs leading-5 text-apex-text">
          {secondary.length > 0 ? secondary.join(", ") : "Keine Angaben"}
        </p>
      </div>
    </div>
  );
}

export default function TrainingPlanPage() {
  const [days, setDays] = useState<TrainingDay[]>([]);
  const [logs, setLogs] = useState<WorkoutLog[]>([]);
  const [dayName, setDayName] = useState("");

  const [exerciseNames, setExerciseNames] = useState<Record<string, string>>({});
  const [exerciseSets, setExerciseSets] = useState<Record<string, string>>({});
  const [exerciseReps, setExerciseReps] = useState<Record<string, string>>({});
  const [exerciseWeights, setExerciseWeights] = useState<Record<string, string>>({});

  const [editingId, setEditingId] = useState<string | null>(null);
  const [muscleEditingId, setMuscleEditingId] = useState<string | null>(null);
  const [showMuscles, setShowMuscles] = useState<Record<string, boolean>>({});

  const [editValues, setEditValues] = useState<EditValues>({
    name: "",
    sets: "3",
    reps: "8",
    weights: "",
  });

  const [pendingExercise, setPendingExercise] =
    useState<PendingExercise | null>(null);

  const [loaded, setLoaded] = useState(false);
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    try {
      const stored = localStorage.getItem(STORAGE_KEY);
      const storedLogs = localStorage.getItem(LOG_KEY);

      if (stored) {
        const parsed = JSON.parse(stored);

        if (Array.isArray(parsed)) {
          setDays(
            parsed.map((day) => ({
              ...day,
              exercises: (day.exercises || []).map((exercise: Exercise) => ({
                ...exercise,
                weights: Array.isArray(exercise.weights)
                  ? exercise.weights
                  : Array(exercise.sets).fill(null),
              })),
            }))
          );
        }
      }

      if (storedLogs) {
        const parsedLogs = JSON.parse(storedLogs);

        if (Array.isArray(parsedLogs)) {
          setLogs(parsedLogs);
        }
      }
    } catch {
      console.error("Trainingsdaten konnten nicht geladen werden.");
    }

    setLoaded(true);
  }, []);

  function savePlan(nextDays: TrainingDay[]) {
    setDays(nextDays);

    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(nextDays));
      setSaved(true);
      window.setTimeout(() => setSaved(false), 2000);
    } catch {
      alert("Der Trainingsplan konnte nicht gespeichert werden.");
    }
  }

  function addDay() {
    const name = dayName.trim();

    if (!name) return;

    savePlan([
      ...days,
      {
        id: crypto.randomUUID(),
        name,
        exercises: [],
      },
    ]);

    setDayName("");
  }

  function addExercise(dayId: string) {
    const name = (exerciseNames[dayId] || "").trim();
    const sets = Number(exerciseSets[dayId] || 3);
    const reps = (exerciseReps[dayId] || "8").trim();
    const weightText = exerciseWeights[dayId] || "";

    if (
      !name ||
      !Number.isInteger(sets) ||
      sets < 1 ||
      sets > 20 ||
      !reps
    ) {
      alert("Bitte überprüfe deine Angaben.");
      return;
    }

    const weights = parseWeights(weightText, sets);

    if (!weights) {
      alert(
        `Bitte gib genau ${sets} gültige Gewichte an, getrennt durch Kommas. Negative Werte sind erlaubt.`
      );
      return;
    }

    const knownExercise = findExerciseAnywhere(name);

    if (!knownExercise) {
      setPendingExercise({
        dayId,
        name,
        sets,
        reps,
        weights,
      });
      return;
    }

    savePlan(
      days.map((day) =>
        day.id === dayId
          ? {
              ...day,
              exercises: [
                ...day.exercises,
                {
                  id: crypto.randomUUID(),
                  name,
                  sets,
                  reps,
                  weights,
                },
              ],
            }
          : day
      )
    );

    clearAddFields(dayId);
  }

  function clearAddFields(dayId: string) {
    setExerciseNames((old) => ({ ...old, [dayId]: "" }));
    setExerciseSets((old) => ({ ...old, [dayId]: "3" }));
    setExerciseReps((old) => ({ ...old, [dayId]: "8" }));
    setExerciseWeights((old) => ({ ...old, [dayId]: "" }));
  }

  function startEditing(exercise: Exercise) {
    setEditingId(exercise.id);
    setMuscleEditingId(null);

    setEditValues({
      name: exercise.name,
      sets: String(exercise.sets),
      reps: exercise.reps,
      weights: exercise.weights
        .map((weight) => (weight === null ? "" : String(weight)))
        .join(", "),
    });
  }

  function cancelEditing() {
    setEditingId(null);

    setEditValues({
      name: "",
      sets: "3",
      reps: "8",
      weights: "",
    });
  }

  function saveExerciseEdit(dayId: string, exerciseId: string) {
    const name = editValues.name.trim();
    const sets = Number(editValues.sets);
    const reps = editValues.reps.trim();

    if (
      !name ||
      !Number.isInteger(sets) ||
      sets < 1 ||
      sets > 20 ||
      !reps
    ) {
      alert("Bitte überprüfe Name, Satzanzahl und Wiederholungen.");
      return;
    }

    const weights = parseWeights(editValues.weights, sets);

    if (!weights) {
      alert(
        `Bitte gib genau ${sets} gültige Gewichte an, getrennt durch Kommas. Negative Werte sind erlaubt.`
      );
      return;
    }

    const knownExercise = findExerciseAnywhere(name);

    if (!knownExercise) {
      setPendingExercise({
        dayId,
        exerciseId,
        name,
        sets,
        reps,
        weights,
      });
      return;
    }

    const nextDays = days.map((day) =>
      day.id === dayId
        ? {
            ...day,
            exercises: day.exercises.map((exercise) =>
              exercise.id === exerciseId
                ? {
                    ...exercise,
                    name,
                    sets,
                    reps,
                    weights,
                  }
                : exercise
            ),
          }
        : day
    );

    savePlan(nextDays);
    cancelEditing();
  }

  function completePendingExercise(_exercise: ExerciseDefinition) {
    if (!pendingExercise) return;

    const pending = pendingExercise;

    const nextDays = days.map((day) => {
      if (day.id !== pending.dayId) return day;

      if (pending.exerciseId) {
        return {
          ...day,
          exercises: day.exercises.map((exercise) =>
            exercise.id === pending.exerciseId
              ? {
                  ...exercise,
                  name: pending.name,
                  sets: pending.sets,
                  reps: pending.reps,
                  weights: pending.weights,
                }
              : exercise
          ),
        };
      }

      return {
        ...day,
        exercises: [
          ...day.exercises,
          {
            id: crypto.randomUUID(),
            name: pending.name,
            sets: pending.sets,
            reps: pending.reps,
            weights: pending.weights,
          },
        ],
      };
    });

    savePlan(nextDays);

    if (pending.exerciseId) {
      cancelEditing();
    } else {
      clearAddFields(pending.dayId);
    }

    setPendingExercise(null);
  }

  function removeExercise(dayId: string, exerciseId: string) {
    if (!confirm("Möchtest du diese Übung wirklich löschen?")) return;

    savePlan(
      days.map((day) =>
        day.id === dayId
          ? {
              ...day,
              exercises: day.exercises.filter(
                (exercise) => exercise.id !== exerciseId
              ),
            }
          : day
      )
    );

    if (editingId === exerciseId) {
      cancelEditing();
    }

    if (muscleEditingId === exerciseId) {
      setMuscleEditingId(null);
    }
  }

  function removeDay(dayId: string) {
    if (!confirm("Möchtest du diesen Trainingstag wirklich löschen?")) return;

    savePlan(days.filter((day) => day.id !== dayId));

    if (pendingExercise?.dayId === dayId) {
      setPendingExercise(null);
    }
  }

  function toggleMuscleDetails(exerciseId: string) {
    setShowMuscles((old) => ({
      ...old,
      [exerciseId]: !old[exerciseId],
    }));
  }

  function openMuscleEditor(exerciseId: string) {
    setEditingId(null);
    setMuscleEditingId((current) =>
      current === exerciseId ? null : exerciseId
    );
  }

  function handleMuscleMappingSaved(_exercise: ExerciseDefinition) {
    setMuscleEditingId(null);
  }

  if (!loaded) {
    return (
      <main className="min-h-screen p-8 text-apex-text">
        Trainingsplan wird geladen ...
      </main>
    );
  }

  return (
    <main className="min-h-screen px-4 py-8 sm:px-8 lg:px-12">
      <div className="mx-auto max-w-5xl">
        <Link
          href="/training"
          className="mb-8 inline-flex items-center gap-2 text-sm text-apex-muted hover:text-apex-aqua"
        >
          <ArrowLeft size={17} />
          Zurück zum Training
        </Link>

        <header className="mb-8">
          <p className="text-xs font-bold tracking-[0.2em] text-apex-aqua">
            DEINE TRAININGSSTRUKTUR
          </p>

          <h1 className="mt-2 text-4xl font-black">
            Trainingsplan<span className="text-apex-aqua">.</span>
          </h1>

          <p className="mt-3 text-sm leading-7 text-apex-muted">
            Lege für jeden Satz dein eigenes Zielgewicht und deine
            Zielwiederholungen fest. Du kannst deine Übungen jederzeit bearbeiten
            und ihre Muskelzuordnung kontrollieren.
          </p>
        </header>

        <section className="glass-panel rounded-2xl p-5 sm:p-6">
          <div className="mb-4 flex items-center gap-3">
            <CalendarDays className="text-apex-aqua" size={22} />
            <h2 className="text-lg font-bold">
              Trainingstag hinzufügen
            </h2>
          </div>

          <div className="flex flex-col gap-3 sm:flex-row">
            <input
              value={dayName}
              onChange={(event) => setDayName(event.target.value)}
              placeholder="z. B. Rücken, Bizeps"
              className="min-w-0 flex-1 rounded-xl border border-apex-line bg-apex-bg px-4 py-3 text-sm outline-none focus:border-apex-aqua"
            />

            <button
              onClick={addDay}
              className="flex items-center justify-center gap-2 rounded-xl bg-apex-aqua px-5 py-3 text-sm font-bold text-apex-bg"
            >
              <Plus size={18} />
              Trainingstag
            </button>
          </div>
        </section>

        <div className="mt-6 rounded-xl border border-apex-line bg-apex-panel p-4">
          <p className="mb-3 text-sm font-bold">Steigerungsanzeige</p>

          <div className="flex flex-wrap gap-3">
            <ProgressBadge status="increase" />
            <ProgressBadge status="keep" />
            <ProgressBadge status="unknown" />
          </div>

          <p className="mt-3 text-xs leading-5 text-apex-muted">
            Die Bewertung bezieht sich auf deine letzte dokumentierte
            Trainingseinheit. Du entscheidest selbst, ob und wie du
            beim nächsten Training etwas veränderst.
          </p>
        </div>

        <div className="mt-6 space-y-5">
          {days.length === 0 && (
            <div className="glass-panel rounded-2xl px-6 py-12 text-center">
              <Dumbbell className="mx-auto text-apex-muted" size={34} />

              <h2 className="mt-4 text-lg font-bold">
                Noch keine Trainingstage
              </h2>

              <p className="mt-2 text-sm text-apex-muted">
                Lege oben deinen ersten Trainingstag an.
              </p>
            </div>
          )}

          {days.map((day, index) => (
            <section
              key={day.id}
              className="glass-panel rounded-2xl p-5 sm:p-6"
            >
              <div className="mb-5 flex items-center justify-between gap-3">
                <div>
                  <p className="text-xs font-bold tracking-widest text-apex-aqua">
                    TRAININGSTAG {index + 1}
                  </p>

                  <h2 className="mt-1 text-xl font-bold">
                    {day.name}
                  </h2>
                </div>

                <button
                  onClick={() => removeDay(day.id)}
                  aria-label="Trainingstag löschen"
                  className="rounded-lg p-2 text-apex-muted hover:text-red-400"
                >
                  <Trash2 size={19} />
                </button>
              </div>

              {day.exercises.length > 0 ? (
                <div className="mb-5 space-y-3">
                  {day.exercises.map((exercise, exerciseIndex) => {
                    const latestLog = getLatestExerciseLog(
                      exercise.id,
                      logs
                    );

                    const status = getProgressStatus(latestLog);
                    const muscleDefinition = findExerciseAnywhere(
                      exercise.name
                    );

                    const detailsVisible = !!showMuscles[exercise.id];

                    return (
                      <div
                        key={exercise.id}
                        className={`rounded-xl border bg-apex-bg/60 p-4 ${
                          status === "increase"
                            ? "border-green-500/40"
                            : status === "keep"
                              ? "border-red-500/40"
                              : "border-apex-line"
                        }`}
                      >
                        {editingId === exercise.id ? (
                          <div>
                            <div className="mb-4 flex items-center justify-between">
                              <p className="font-bold text-apex-aqua">
                                Übung bearbeiten
                              </p>

                              <button
                                onClick={cancelEditing}
                                className="rounded-lg p-2 text-apex-muted hover:text-apex-text"
                                aria-label="Bearbeitung abbrechen"
                              >
                                <X size={19} />
                              </button>
                            </div>

                            <div className="grid gap-3 sm:grid-cols-2">
                              <input
                                value={editValues.name}
                                onChange={(event) =>
                                  setEditValues((old) => ({
                                    ...old,
                                    name: event.target.value,
                                  }))
                                }
                                placeholder="Übungsname"
                                className="rounded-xl border border-apex-line bg-apex-panel px-3 py-3 text-sm outline-none focus:border-apex-aqua"
                              />

                              <input
                                type="number"
                                min="1"
                                max="20"
                                value={editValues.sets}
                                onChange={(event) =>
                                  setEditValues((old) => ({
                                    ...old,
                                    sets: event.target.value,
                                  }))
                                }
                                placeholder="Anzahl Sätze"
                                className="rounded-xl border border-apex-line bg-apex-panel px-3 py-3 text-sm outline-none focus:border-apex-aqua"
                              />

                              <input
                                value={editValues.reps}
                                onChange={(event) =>
                                  setEditValues((old) => ({
                                    ...old,
                                    reps: event.target.value,
                                  }))
                                }
                                placeholder="Ziel-Wiederholungen"
                                className="rounded-xl border border-apex-line bg-apex-panel px-3 py-3 text-sm outline-none focus:border-apex-aqua"
                              />

                              <input
                                value={editValues.weights}
                                onChange={(event) =>
                                  setEditValues((old) => ({
                                    ...old,
                                    weights: event.target.value,
                                  }))
                                }
                                placeholder="Gewichte: 75, 80, -20"
                                className="rounded-xl border border-apex-line bg-apex-panel px-3 py-3 text-sm outline-none focus:border-apex-aqua"
                              />
                            </div>

                            <p className="mt-2 text-xs text-apex-muted">
                              Ein Gewicht pro Satz, durch Kommas getrennt.
                              Negative Werte bedeuten Unterstützung.
                            </p>

                            <div className="mt-4 flex flex-wrap gap-2">
                              <button
                                onClick={() =>
                                  saveExerciseEdit(day.id, exercise.id)
                                }
                                className="inline-flex items-center gap-2 rounded-xl bg-apex-aqua px-4 py-2.5 text-sm font-bold text-apex-bg"
                              >
                                <Check size={17} />
                                Änderungen speichern
                              </button>

                              <button
                                onClick={cancelEditing}
                                className="inline-flex items-center gap-2 rounded-xl border border-apex-line px-4 py-2.5 text-sm font-semibold text-apex-muted"
                              >
                                <X size={17} />
                                Abbrechen
                              </button>
                            </div>
                          </div>
                        ) : (
                          <>
                            <div className="flex flex-wrap items-center justify-between gap-3">
                              <div>
                                <p className="text-sm font-bold">
                                  {exerciseIndex + 1}. {exercise.name}
                                </p>

                                <p className="mt-1 text-xs text-apex-muted">
                                  {exercise.sets} Sätze × {exercise.reps} Wiederholungen
                                </p>
                              </div>

                              <div className="flex flex-wrap items-center gap-2">
                                <ProgressBadge status={status} />

                                <button
                                  onClick={() => startEditing(exercise)}
                                  aria-label={`${exercise.name} bearbeiten`}
                                  className="rounded-lg p-2 text-apex-muted hover:bg-apex-aqua/10 hover:text-apex-aqua"
                                >
                                  <Pencil size={18} />
                                </button>

                                <button
                                  onClick={() =>
                                    removeExercise(day.id, exercise.id)
                                  }
                                  aria-label={`${exercise.name} löschen`}
                                  className="rounded-lg p-2 text-apex-muted hover:bg-red-500/10 hover:text-red-400"
                                >
                                  <Trash2 size={18} />
                                </button>
                              </div>
                            </div>

                            {latestLog && (
                              <p className="mt-2 text-xs text-apex-muted">
                                Letztes Training:{" "}
                                {latestLog.sets.every(
                                  (set) =>
                                    set.actualReps.trim() !== "" &&
                                    set.targetReps.trim() !== ""
                                )
                                  ? "Wiederholungen ausgewertet"
                                  : "Nicht vollständig dokumentiert"}
                              </p>
                            )}

                            <div className="mt-3 flex flex-wrap gap-2">
                              {Array.from(
                                { length: exercise.sets },
                                (_, i) => (
                                  <div
                                    key={i}
                                    className="rounded-lg border border-apex-line px-3 py-2 text-xs"
                                  >
                                    <span className="text-apex-muted">
                                      Satz {i + 1}
                                    </span>

                                    <p className="mt-1 font-bold text-apex-aqua">
                                      {formatWeight(exercise.weights?.[i])}
                                    </p>
                                  </div>
                                )
                              )}
                            </div>

                            <div className="mt-4 border-t border-apex-line pt-3">
                              <div className="flex flex-wrap items-center justify-between gap-2">
                                <button
                                  onClick={() =>
                                    toggleMuscleDetails(exercise.id)
                                  }
                                  className="inline-flex items-center gap-2 text-xs font-semibold text-apex-aqua hover:brightness-125"
                                >
                                  <Activity size={15} />
                                  Muskelzuordnung{" "}
                                  {detailsVisible ? (
                                    <ChevronUp size={15} />
                                  ) : (
                                    <ChevronDown size={15} />
                                  )}
                                </button>

                                <button
                                  onClick={() =>
                                    openMuscleEditor(exercise.id)
                                  }
                                  className="rounded-lg border border-apex-aqua/30 px-3 py-2 text-xs font-semibold text-apex-aqua hover:bg-apex-aqua/10"
                                >
                                  Muskeln bearbeiten
                                </button>
                              </div>

                              {detailsVisible && (
                                <MuscleSummary
                                  exercise={muscleDefinition}
                                />
                              )}

                              {muscleEditingId === exercise.id && (
                                <div className="mt-4">
                                  <ExerciseMuscleEditor
                                    key={exercise.id}
                                    initialName={exercise.name}
                                    initialExercise={muscleDefinition ?? undefined}
                                    onSaved={handleMuscleMappingSaved}
                                    onCancel={() =>
                                      setMuscleEditingId(null)
                                    }
                                  />
                                </div>
                              )}
                            </div>
                          </>
                        )}
                      </div>
                    );
                  })}
                </div>
              ) : (
                <p className="mb-5 text-sm text-apex-muted">
                  Noch keine Übungen eingetragen.
                </p>
              )}

              {pendingExercise?.dayId === day.id && (
                <div className="mb-5">
                  <ExerciseMuscleEditor
                    key={`${pendingExercise.dayId}-${pendingExercise.exerciseId ?? "new"}`}
                    initialName={pendingExercise.name}
                    onSaved={completePendingExercise}
                    onCancel={() => setPendingExercise(null)}
                  />
                </div>
              )}

              <div className="rounded-xl border border-apex-line bg-apex-bg/50 p-4">
                <p className="mb-3 text-sm font-bold">
                  Übung hinzufügen
                </p>

                <div className="grid gap-3 sm:grid-cols-2">
                  <input
                    value={exerciseNames[day.id] || ""}
                    onChange={(event) =>
                      setExerciseNames((old) => ({
                        ...old,
                        [day.id]: event.target.value,
                      }))
                    }
                    placeholder="Übungsname"
                    className="rounded-xl border border-apex-line bg-apex-panel px-3 py-3 text-sm outline-none focus:border-apex-aqua"
                  />

                  <input
                    type="number"
                    min="1"
                    max="20"
                    value={exerciseSets[day.id] ?? "3"}
                    onChange={(event) =>
                      setExerciseSets((old) => ({
                        ...old,
                        [day.id]: event.target.value,
                      }))
                    }
                    placeholder="Anzahl Sätze"
                    className="rounded-xl border border-apex-line bg-apex-panel px-3 py-3 text-sm outline-none focus:border-apex-aqua"
                  />

                  <input
                    value={exerciseReps[day.id] ?? "8"}
                    onChange={(event) =>
                      setExerciseReps((old) => ({
                        ...old,
                        [day.id]: event.target.value,
                      }))
                    }
                    placeholder="Ziel-Wiederholungen"
                    className="rounded-xl border border-apex-line bg-apex-panel px-3 py-3 text-sm outline-none focus:border-apex-aqua"
                  />

                  <input
                    value={exerciseWeights[day.id] || ""}
                    onChange={(event) =>
                      setExerciseWeights((old) => ({
                        ...old,
                        [day.id]: event.target.value,
                      }))
                    }
                    placeholder="Gewichte: 75, 80, -20"
                    className="rounded-xl border border-apex-line bg-apex-panel px-3 py-3 text-sm outline-none focus:border-apex-aqua"
                  />
                </div>

                <p className="mt-2 text-xs text-apex-muted">
                  Ein Gewicht pro Satz, durch Kommas getrennt.
                  Beispiel: 75, 80, 85 oder -30, -25, -20.
                  Negative Werte stehen für Unterstützung.
                </p>

                <button
                  onClick={() => addExercise(day.id)}
                  className="mt-4 inline-flex items-center gap-2 rounded-xl border border-apex-aqua/40 px-4 py-2.5 text-sm font-bold text-apex-aqua hover:bg-apex-aqua/10"
                >
                  <Plus size={17} />
                  Übung hinzufügen
                </button>
              </div>
            </section>
          ))}
        </div>

        <div className="mt-6 flex items-center justify-between gap-3 rounded-xl border border-apex-line bg-apex-panel p-4">
          <p className="text-sm text-apex-muted">
            {days.length} Trainingstage ·{" "}
            {days.reduce(
              (total, day) => total + day.exercises.length,
              0
            )} Übungen
          </p>

          <span className="flex items-center gap-2 text-xs font-semibold text-apex-aqua">
            <Save size={16} />
            {saved ? "Gespeichert" : "Automatische Speicherung"}
          </span>
        </div>
      </div>
    </main>
  );
}
