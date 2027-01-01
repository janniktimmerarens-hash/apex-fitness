
import {
  EXERCISES,
  findExercise,
  type ExerciseDefinition,
  type MuscleId,
} from "./exercise-database";

const CUSTOM_EXERCISES_KEY = "apex-custom-exercises-v1";
const EXERCISE_OVERRIDES_KEY = "apex-exercise-overrides-v1";

export type CustomExercise = ExerciseDefinition & {
  createdAt: string;
};

export type ExerciseMuscleOverride = {
  exerciseId: string;
  primaryMuscles: MuscleId[];
  secondaryMuscles: MuscleId[];
  updatedAt: string;
};

function normalizeName(value: string): string {
  return value
    .toLowerCase()
    .trim()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

function matchesName(
  exercise: ExerciseDefinition,
  search: string
): boolean {
  const normalizedSearch = normalizeName(search);

  return [exercise.name, ...exercise.aliases].some(
    (name) => normalizeName(name) === normalizedSearch
  );
}

/**
 * Lädt alle selbst angelegten Übungen.
 */
export function getCustomExercises(): CustomExercise[] {
  if (typeof window === "undefined") return [];

  try {
    const stored = localStorage.getItem(CUSTOM_EXERCISES_KEY);

    if (!stored) return [];

    const parsed: unknown = JSON.parse(stored);

    if (!Array.isArray(parsed)) return [];

    return parsed.filter(
      (item): item is CustomExercise =>
        item !== null &&
        typeof item === "object" &&
        typeof item.id === "string" &&
        typeof item.name === "string" &&
        Array.isArray(item.primaryMuscles) &&
        Array.isArray(item.secondaryMuscles)
    );
  } catch {
    return [];
  }
}

/**
 * Lädt alle individuell angepassten Muskelzuordnungen.
 */
export function getExerciseOverrides(): ExerciseMuscleOverride[] {
  if (typeof window === "undefined") return [];

  try {
    const stored = localStorage.getItem(EXERCISE_OVERRIDES_KEY);

    if (!stored) return [];

    const parsed: unknown = JSON.parse(stored);

    if (!Array.isArray(parsed)) return [];

    return parsed.filter(
      (item): item is ExerciseMuscleOverride =>
        item !== null &&
        typeof item === "object" &&
        typeof item.exerciseId === "string" &&
        Array.isArray(item.primaryMuscles) &&
        Array.isArray(item.secondaryMuscles)
    );
  } catch {
    return [];
  }
}

/**
 * Speichert eine individuelle Muskelzuordnung.
 * Funktioniert für Standardübungen und eigene Übungen.
 */
export function saveExerciseMuscles(data: {
  exerciseId: string;
  primaryMuscles: MuscleId[];
  secondaryMuscles: MuscleId[];
}): ExerciseMuscleOverride {
  if (typeof window === "undefined") {
    throw new Error("Die Muskelzuordnung kann nur im Browser gespeichert werden.");
  }

  if (data.primaryMuscles.length === 0) {
    throw new Error("Bitte wähle mindestens einen Hauptmuskel aus.");
  }

  const allMuscles = new Set<MuscleId>([
    ...data.primaryMuscles,
    ...data.secondaryMuscles,
  ]);

  const override: ExerciseMuscleOverride = {
    exerciseId: data.exerciseId,
    primaryMuscles: [...data.primaryMuscles],
    secondaryMuscles: [...allMuscles].filter(
      (muscle) => !data.primaryMuscles.includes(muscle)
    ),
    updatedAt: new Date().toISOString(),
  };

  const existing = getExerciseOverrides();

  const updated = [
    ...existing.filter(
      (item) => item.exerciseId !== data.exerciseId
    ),
    override,
  ];

  localStorage.setItem(
    EXERCISE_OVERRIDES_KEY,
    JSON.stringify(updated)
  );

  return override;
}

/**
 * Entfernt eine individuelle Zuordnung.
 * Danach gilt wieder die ursprüngliche Datenbank-Zuordnung.
 */
export function resetExerciseMuscles(exerciseId: string): void {
  if (typeof window === "undefined") return;

  const remaining = getExerciseOverrides().filter(
    (item) => item.exerciseId !== exerciseId
  );

  localStorage.setItem(
    EXERCISE_OVERRIDES_KEY,
    JSON.stringify(remaining)
  );
}

/**
 * Sucht zuerst in der Standarddatenbank,
 * anschließend bei den eigenen Übungen.
 *
 * Individuelle Muskelzuordnungen haben Vorrang.
 */
export function findExerciseAnywhere(
  name: string
): ExerciseDefinition | null {
  const standardExercise = findExercise(name);

  const customExercises = getCustomExercises();

  const exercise =
    standardExercise ??
    customExercises.find((item) => matchesName(item, name)) ??
    null;

  if (!exercise) return null;

  const override = getExerciseOverrides().find(
    (item) => item.exerciseId === exercise.id
  );

  if (!override) return exercise;

  return {
    ...exercise,
    primaryMuscles: override.primaryMuscles,
    secondaryMuscles: override.secondaryMuscles,
  };
}

/**
 * Speichert eine selbst angelegte Übung.
 */
export function saveCustomExercise(data: {
  name: string;
  aliases?: string[];
  primaryMuscles: MuscleId[];
  secondaryMuscles: MuscleId[];
}): CustomExercise {
  if (typeof window === "undefined") {
    throw new Error("Eigene Übungen können nur im Browser gespeichert werden.");
  }

  const name = data.name.trim();

  if (!name) {
    throw new Error("Bitte gib einen Übungsnamen ein.");
  }

  if (data.primaryMuscles.length === 0) {
    throw new Error("Bitte wähle mindestens einen Hauptmuskel aus.");
  }

  const existing = getCustomExercises();

  const duplicate =
    existing.some((item) => matchesName(item, name)) ||
    EXERCISES.some((item) => matchesName(item, name));

  if (duplicate) {
    throw new Error(
      "Diese Übung ist bereits in der Datenbank vorhanden."
    );
  }

  const allMuscles = new Set<MuscleId>([
    ...data.primaryMuscles,
    ...data.secondaryMuscles,
  ]);

  const exercise: CustomExercise = {
    id: `custom-${crypto.randomUUID()}`,
    name,
    aliases: [
      ...new Set(
        (data.aliases ?? [])
          .map((alias) => alias.trim())
          .filter(Boolean)
      ),
    ],
    primaryMuscles: [...data.primaryMuscles],
    secondaryMuscles: [...allMuscles].filter(
      (muscle) => !data.primaryMuscles.includes(muscle)
    ),
    createdAt: new Date().toISOString(),
  };

  localStorage.setItem(
    CUSTOM_EXERCISES_KEY,
    JSON.stringify([...existing, exercise])
  );

  return exercise;
}

/**
 * Löscht eine selbst angelegte Übung.
 */
export function deleteCustomExercise(id: string): void {
  if (typeof window === "undefined") return;

  const remaining = getCustomExercises().filter(
    (exercise) => exercise.id !== id
  );

  localStorage.setItem(
    CUSTOM_EXERCISES_KEY,
    JSON.stringify(remaining)
  );

  resetExerciseMuscles(id);
}
