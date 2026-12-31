
"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  Dumbbell,
  CalendarDays,
  Check,
  Save,
  Clock,
} from "lucide-react";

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

const PLAN_KEY = "apex-training-plan-v1";
const LOG_KEY = "apex-workout-logs-v1";

function formatWeight(weight: number | null) {
  if (weight === null) return "Kein Gewicht";
  if (weight < 0) return `${Math.abs(weight)} kg Unterstützung`;
  return `${weight} kg`;
}

export default function WorkoutPage() {
  const [days, setDays] = useState<TrainingDay[]>([]);
  const [selectedDay, setSelectedDay] = useState("");
  const [workout, setWorkout] = useState<WorkoutExercise[]>([]);
  const [logs, setLogs] = useState<WorkoutLog[]>([]);
  const [date, setDate] = useState(
    new Date().toISOString().slice(0, 10)
  );
  const [loaded, setLoaded] = useState(false);
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    try {
      const planData = localStorage.getItem(PLAN_KEY);
      const logData = localStorage.getItem(LOG_KEY);

      if (planData) {
        const parsed = JSON.parse(planData);
        if (Array.isArray(parsed)) setDays(parsed);
      }

      if (logData) {
        const parsed = JSON.parse(logData);
        if (Array.isArray(parsed)) setLogs(parsed);
      }
    } catch {
      console.error("Trainingsdaten konnten nicht geladen werden.");
    }

    setLoaded(true);
  }, []);

  function startWorkout(dayId: string) {
    const day = days.find((item) => item.id === dayId);
    if (!day) return;

    setSelectedDay(dayId);

    setWorkout(
      day.exercises.map((exercise) => ({
        exerciseId: exercise.id,
        name: exercise.name,
        sets: Array.from({ length: exercise.sets }, (_, index) => ({
          plannedWeight: exercise.weights?.[index] ?? null,
          actualWeight:
            exercise.weights?.[index] == null
              ? ""
              : String(exercise.weights[index]),
          targetReps: exercise.reps,
          actualReps: "",
          completed: false,
        })),
      }))
    );
  }

  function updateSet(
    exerciseIndex: number,
    setIndex: number,
    field: keyof WorkoutSet,
    value: string | boolean
  ) {
    setWorkout((current) =>
      current.map((exercise, eIndex) =>
        eIndex === exerciseIndex
          ? {
              ...exercise,
              sets: exercise.sets.map((set, sIndex) =>
                sIndex === setIndex
                  ? { ...set, [field]: value }
                  : set
              ),
            }
          : exercise
      )
    );
  }

  function saveWorkout() {
    if (!selectedDay || workout.length === 0) return;

    const day = days.find((item) => item.id === selectedDay);
    if (!day) return;

    const newLog: WorkoutLog = {
      id: crypto.randomUUID(),
      date,
      dayName: day.name,
      exercises: workout,
    };

    const nextLogs = [newLog, ...logs];

    try {
      localStorage.setItem(LOG_KEY, JSON.stringify(nextLogs));
      setLogs(nextLogs);
      setSaved(true);
      setSelectedDay("");
      setWorkout([]);
    } catch {
      alert("Das Workout konnte nicht gespeichert werden.");
    }
  }

  function cancelWorkout() {
    if (!confirm("Möchtest du das aktuelle Workout wirklich abbrechen?")) {
      return;
    }

    setSelectedDay("");
    setWorkout([]);
  }

  if (!loaded) {
    return (
      <main className="min-h-screen p-8 text-apex-text">
        Workout wird geladen ...
      </main>
    );
  }

  const selected = days.find((day) => day.id === selectedDay);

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
            TRAINING DOKUMENTIEREN
          </p>
          <h1 className="mt-2 text-4xl font-black">
            Workout<span className="text-apex-aqua">.</span>
          </h1>
          <p className="mt-3 text-sm leading-7 text-apex-muted">
            Dokumentiere deine tatsächlichen Wiederholungen und Gewichte
            und vergleiche sie mit deinen geplanten Vorgaben.
          </p>
        </header>

        {!selectedDay ? (
          <>
            <section className="glass-panel rounded-2xl p-5 sm:p-6">
              <div className="mb-4 flex items-center gap-3">
                <CalendarDays className="text-apex-aqua" size={22} />
                <h2 className="text-lg font-bold">Training auswählen</h2>
              </div>

              <label className="mb-2 block text-xs text-apex-muted">
                Datum des Trainings
              </label>
              <input
                type="date"
                value={date}
                onChange={(event) => setDate(event.target.value)}
                className="mb-5 w-full rounded-xl border border-apex-line bg-apex-bg px-4 py-3 text-sm"
              />

              {days.length === 0 ? (
                <p className="text-sm text-apex-muted">
                  Du hast noch keinen Trainingsplan angelegt.
                  Erstelle zuerst deine Trainingstage.
                </p>
              ) : (
                <div className="space-y-3">
                  {days.map((day) => (
                    <button
                      key={day.id}
                      onClick={() => startWorkout(day.id)}
                      className="flex w-full items-center justify-between rounded-xl border border-apex-line bg-apex-bg/60 p-4 text-left transition hover:border-apex-aqua"
                    >
                      <div>
                        <p className="font-bold">{day.name}</p>
                        <p className="mt-1 text-xs text-apex-muted">
                          {day.exercises.length} Übungen
                        </p>
                      </div>
                      <Dumbbell size={20} className="text-apex-aqua" />
                    </button>
                  ))}
                </div>
              )}
            </section>

            <section className="mt-6">
              <h2 className="mb-4 text-lg font-bold">
                Letzte Workouts
              </h2>

              {logs.length === 0 ? (
                <div className="glass-panel rounded-xl p-5 text-sm text-apex-muted">
                  Bisher wurden noch keine Workouts gespeichert.
                </div>
              ) : (
                <div className="space-y-3">
                  {logs.slice(0, 10).map((log) => (
                    <div
                      key={log.id}
                      className="glass-panel rounded-xl p-4"
                    >
                      <div className="flex items-center justify-between gap-3">
                        <div>
                          <p className="font-bold">{log.dayName}</p>
                          <p className="mt-1 text-xs text-apex-muted">
                            {new Date(
                              `${log.date}T12:00:00`
                            ).toLocaleDateString("de-DE")}
                          </p>
                        </div>
                        <Clock size={18} className="text-apex-aqua" />
                      </div>
                      <p className="mt-3 text-xs text-apex-muted">
                        {log.exercises.length} Übungen dokumentiert
                      </p>
                    </div>
                  ))}
                </div>
              )}
            </section>
          </>
        ) : (
          <>
            <section className="glass-panel rounded-2xl p-5 sm:p-6">
              <div className="mb-5 flex items-center justify-between gap-3">
                <div>
                  <p className="text-xs font-bold tracking-widest text-apex-aqua">
                    AKTUELLES WORKOUT
                  </p>
                  <h2 className="mt-1 text-2xl font-bold">
                    {selected?.name}
                  </h2>
                </div>

                <button
                  onClick={cancelWorkout}
                  className="text-sm text-apex-muted hover:text-red-400"
                >
                  Abbrechen
                </button>
              </div>

              <div className="space-y-5">
                {workout.map((exercise, exerciseIndex) => (
                  <section
                    key={exercise.exerciseId}
                    className="rounded-xl border border-apex-line bg-apex-bg/60 p-4"
                  >
                    <h3 className="mb-4 font-bold">
                      {exercise.name}
                    </h3>

                    <div className="space-y-3">
                      {exercise.sets.map((set, setIndex) => (
                        <div
                          key={setIndex}
                          className="rounded-xl border border-apex-line bg-apex-panel p-3"
                        >
                          <div className="mb-3 flex items-center justify-between">
                            <span className="text-sm font-bold">
                              Satz {setIndex + 1}
                            </span>
                            <span className="text-xs text-apex-muted">
                              Ziel: {set.targetReps} Wiederholungen
                            </span>
                          </div>

                          <div className="mb-3 grid grid-cols-2 gap-3">
                            <div>
                              <label className="mb-1 block text-xs text-apex-muted">
                                Geplantes Gewicht
                              </label>
                              <p className="rounded-lg bg-apex-bg px-3 py-3 text-sm text-apex-aqua">
                                {formatWeight(set.plannedWeight)}
                              </p>
                            </div>

                            <div>
                              <label className="mb-1 block text-xs text-apex-muted">
                                Tatsächliches Gewicht (kg)
                              </label>
                              <input
                                type="number"
                                step="0.5"
                                value={set.actualWeight}
                                onChange={(event) =>
                                  updateSet(
                                    exerciseIndex,
                                    setIndex,
                                    "actualWeight",
                                    event.target.value
                                  )
                                }
                                placeholder="z. B. -20"
                                className="w-full rounded-lg border border-apex-line bg-apex-bg px-3 py-3 text-sm outline-none focus:border-apex-aqua"
                              />
                            </div>
                          </div>

                          <div className="grid grid-cols-2 gap-3">
                            <div>
                              <label className="mb-1 block text-xs text-apex-muted">
                                Tatsächliche Wiederholungen
                              </label>
                              <input
                                type="number"
                                min="0"
                                value={set.actualReps}
                                onChange={(event) =>
                                  updateSet(
                                    exerciseIndex,
                                    setIndex,
                                    "actualReps",
                                    event.target.value
                                  )
                                }
                                placeholder="z. B. 8"
                                className="w-full rounded-lg border border-apex-line bg-apex-bg px-3 py-3 text-sm outline-none focus:border-apex-aqua"
                              />
                            </div>

                            <div className="flex items-end">
                              <label className="flex min-h-[44px] w-full cursor-pointer items-center gap-2 rounded-lg border border-apex-line bg-apex-bg px-3 py-2 text-xs">
                                <input
                                  type="checkbox"
                                  checked={set.completed}
                                  onChange={(event) =>
                                    updateSet(
                                      exerciseIndex,
                                      setIndex,
                                      "completed",
                                      event.target.checked
                                    )
                                  }
                                  className="h-4 w-4 accent-[#38D9D0]"
                                />
                                Satz erledigt
                              </label>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  </section>
                ))}
              </div>

              <button
                onClick={saveWorkout}
                className="mt-6 flex w-full items-center justify-center gap-2 rounded-xl bg-apex-aqua px-5 py-4 font-bold text-apex-bg"
              >
                <Save size={19} />
                Workout speichern
              </button>
            </section>
          </>
        )}
      </div>
    </main>
  );
}
