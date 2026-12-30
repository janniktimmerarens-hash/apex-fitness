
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
} from "lucide-react";

type Exercise = {
  id: string;
  name: string;
  sets: number;
  reps: string;
};

type TrainingDay = {
  id: string;
  name: string;
  exercises: Exercise[];
};

const STORAGE_KEY = "apex-training-plan-v1";

export default function TrainingPlanPage() {
  const [days, setDays] = useState<TrainingDay[]>([]);
  const [dayName, setDayName] = useState("");
  const [exerciseNames, setExerciseNames] = useState<Record<string, string>>({});
  const [exerciseSets, setExerciseSets] = useState<Record<string, string>>({});
  const [exerciseReps, setExerciseReps] = useState<Record<string, string>>({});
  const [loaded, setLoaded] = useState(false);
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    try {
      const stored = localStorage.getItem(STORAGE_KEY);
      if (stored) {
        const parsed = JSON.parse(stored);
        if (Array.isArray(parsed)) {
          setDays(parsed);
        }
      }
    } catch {
      console.error("Trainingsplan konnte nicht geladen werden.");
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

    const nextDays = [
      ...days,
      {
        id: crypto.randomUUID(),
        name,
        exercises: [],
      },
    ];

    savePlan(nextDays);
    setDayName("");
  }

  function addExercise(dayId: string) {
    const name = (exerciseNames[dayId] || "").trim();
    const sets = Number(exerciseSets[dayId] || 3);
    const reps = (exerciseReps[dayId] || "8–12").trim();

    if (!name || !Number.isInteger(sets) || sets < 1 || sets > 20 || !reps) {
      alert("Bitte gib einen Übungsnamen, eine gültige Satzanzahl und Wiederholungen ein.");
      return;
    }

    const nextDays = days.map((day) =>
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
              },
            ],
          }
        : day
    );

    savePlan(nextDays);
    setExerciseNames((old) => ({ ...old, [dayId]: "" }));
    setExerciseSets((old) => ({ ...old, [dayId]: "3" }));
    setExerciseReps((old) => ({ ...old, [dayId]: "8–12" }));
  }

  function removeExercise(dayId: string, exerciseId: string) {
    const nextDays = days.map((day) =>
      day.id === dayId
        ? {
            ...day,
            exercises: day.exercises.filter(
              (exercise) => exercise.id !== exerciseId
            ),
          }
        : day
    );
    savePlan(nextDays);
  }

  function removeDay(dayId: string) {
    if (!confirm("Möchtest du diesen Trainingstag wirklich löschen?")) return;
    savePlan(days.filter((day) => day.id !== dayId));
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
            Erstelle deine eigenen Trainingstage und trage die Übungen
            ein, die zu deinem persönlichen Plan gehören.
          </p>
        </header>

        <section className="glass-panel rounded-2xl p-5 sm:p-6">
          <div className="mb-4 flex items-center gap-3">
            <CalendarDays className="text-apex-aqua" size={22} />
            <h2 className="text-lg font-bold">Trainingstag hinzufügen</h2>
          </div>

          <div className="flex flex-col gap-3 sm:flex-row">
            <input
              value={dayName}
              onChange={(event) => setDayName(event.target.value)}
              onKeyDown={(event) => {
                if (event.key === "Enter") addDay();
              }}
              placeholder="z. B. Oberkörper, Unterkörper, Ganzkörper"
              className="min-w-0 flex-1 rounded-xl border border-apex-line bg-apex-bg px-4 py-3 text-sm text-apex-text outline-none focus:border-apex-aqua"
            />
            <button
              onClick={addDay}
              className="flex items-center justify-center gap-2 rounded-xl bg-apex-aqua px-5 py-3 text-sm font-bold text-apex-bg hover:brightness-110"
            >
              <Plus size={18} />
              Trainingstag
            </button>
          </div>
        </section>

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
                  <h2 className="mt-1 text-xl font-bold">{day.name}</h2>
                </div>

                <button
                  onClick={() => removeDay(day.id)}
                  aria-label={`${day.name} löschen`}
                  className="rounded-lg p-2 text-apex-muted hover:bg-red-500/10 hover:text-red-400"
                >
                  <Trash2 size={19} />
                </button>
              </div>

              {day.exercises.length > 0 ? (
                <div className="mb-5 space-y-2">
                  {day.exercises.map((exercise, exerciseIndex) => (
                    <div
                      key={exercise.id}
                      className="flex items-center gap-3 rounded-xl border border-apex-line bg-apex-bg/60 p-3"
                    >
                      <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-apex-aqua/10 text-sm font-bold text-apex-aqua">
                        {exerciseIndex + 1}
                      </div>

                      <div className="min-w-0 flex-1">
                        <p className="truncate text-sm font-bold">
                          {exercise.name}
                        </p>
                        <p className="mt-1 text-xs text-apex-muted">
                          {exercise.sets} Sätze · {exercise.reps} Wiederholungen
                        </p>
                      </div>

                      <button
                        onClick={() => removeExercise(day.id, exercise.id)}
                        aria-label={`${exercise.name} löschen`}
                        className="rounded-lg p-2 text-apex-muted hover:text-red-400"
                      >
                        <Trash2 size={17} />
                      </button>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="mb-5 text-sm text-apex-muted">
                  Für diesen Trainingstag wurden noch keine Übungen angelegt.
                </p>
              )}

              <div className="rounded-xl border border-apex-line bg-apex-bg/50 p-4">
                <p className="mb-3 text-sm font-bold">Übung hinzufügen</p>

                <div className="grid gap-3 sm:grid-cols-3">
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
                    placeholder="Sätze"
                    className="rounded-xl border border-apex-line bg-apex-panel px-3 py-3 text-sm outline-none focus:border-apex-aqua"
                  />

                  <input
                    value={exerciseReps[day.id] ?? "8–12"}
                    onChange={(event) =>
                      setExerciseReps((old) => ({
                        ...old,
                        [day.id]: event.target.value,
                      }))
                    }
                    placeholder="Wiederholungen"
                    className="rounded-xl border border-apex-line bg-apex-panel px-3 py-3 text-sm outline-none focus:border-apex-aqua"
                  />
                </div>

                <button
                  onClick={() => addExercise(day.id)}
                  className="mt-3 inline-flex items-center gap-2 rounded-xl border border-apex-aqua/40 px-4 py-2.5 text-sm font-bold text-apex-aqua hover:bg-apex-aqua/10"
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
            {days.reduce((total, day) => total + day.exercises.length, 0)} Übungen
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
