
import {
  EXERCISES,
  findExercise,
  type ExerciseDefinition,
  type MuscleId,
} from "./exercise-database";

const CUSTOM_EXERCISES_KEY = "apex-custom-exercises-v1";

export type CustomExercise = ExerciseDefinition & {
  createdAt: string;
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

function matchesName(exercise: ExerciseDefinition, search: string): boolean {
  const normalizedSearch = normalizeName(search);

  return [exercise.name, ...exercise.aliases].some(
    (name) => normalizeName(name) === normalizedSearch
  );
}

/**
 * Lädt alle selbst angelegten Übungen.
 * Muss im Browser aufgerufen werden.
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
 * Sucht zuerst in der Standarddatenbank,
 * anschließend in den eigenen Übungen.
 */
export function findExerciseAnywhere(
  name: string
): ExerciseDefinition | null {
  const standardExercise = findExercise(name);

  if (standardExercise) return standardExercise;

  const customExercises = getCustomExercises();

  return (
    customExercises.find((exercise) => matchesName(exercise, name)) ?? null
  );
}

/**
 * Speichert eine selbst zugeordnete Übung dauerhaft.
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

  const existing = getCustomExercises();

  const duplicate = existing.some(
    (item) => matchesName(item, name)
  );

  const standardDuplicate = EXERCISES.some(
    (item) => matchesName(item, name)
  );

  if (duplicate || standardDuplicate) {
    throw new Error(
      "Diese Übung ist bereits in der Datenbank vorhanden."
    );
  }

  localStorage.setItem(
    CUSTOM_EXERCISES_KEY,
    JSON.stringify([...existing, exercise])
  );

  return exercise;
}

/**
 * Löscht eine selbst angelegte Übung.
 * Standardübungen können hierüber nicht gelöscht werden.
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
}
