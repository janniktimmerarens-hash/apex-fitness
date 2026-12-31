
"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  Dumbbell,
  CalendarDays,
  Save,
  Trash2,
  ChevronDown,
  ChevronUp,
  Pencil,
  X,
  Check,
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

function localDate() {
  const date = new Date();
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

function formatDate(value: string) {
  if (!value) return "Unbekanntes Datum";
  const [year, month, day] = value.split("-");
  return `${day}.${month}.${year}`;
}

export default function WorkoutPage() {
  const [plan, setPlan] = useState<TrainingDay[]>([]);
  const [logs, setLogs] = useState<WorkoutLog[]>([]);
  const [selectedDay, setSelectedDay] = useState("");
  const [workout, setWorkout] = useState<WorkoutExercise[]>([]);
  const [date, setDate] = useState(localDate());
  const [expandedLog, setExpandedLog] = useState<string | null>(null);
  const [editingLog, setEditingLog] = useState<string | null>(null);
  const [loaded, setLoaded] = useState(false);
  const [message, setMessage] = useState("");

  useEffect(() => {
    try {
      const savedPlan = localStorage.getItem(PLAN_KEY);
      const savedLogs = localStorage.getItem(LOG_KEY);

      if (savedPlan) setPlan(JSON.parse(savedPlan));
      if (savedLogs) setLogs(JSON.parse(savedLogs));
    } catch {
      setMessage("Daten konnten nicht geladen werden.");
    }

    setLoaded(true);
  }, []);

  useEffect(() => {
    if (loaded) {
      localStorage.setItem(LOG_KEY, JSON.stringify(logs));
    }
  }, [logs, loaded]);

  function selectTrainingDay(dayId: string) {
    setSelectedDay(dayId);
    const day = plan.find((item) => item.id === dayId);

    if (!day) {
      setWorkout([]);
      return;
    }

    setWorkout(
      day.exercises.map((exercise) => ({
        exerciseId: exercise.id,
        name: exercise.name,
        sets: Array.from({ length: exercise.sets }, (_, index) => ({
          plannedWeight: exercise.weights[index] ?? null,
          actualWeight:
            exercise.weights[index] === null ||
            exercise.weights[index] === undefined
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
    setWorkout((previous) =>
      previous.map((exercise, index) =>
        index !== exerciseIndex
          ? exercise
          : {
              ...exercise,
              sets: exercise.sets.map((set, currentSet) =>
                currentSet !== setIndex
                  ? set
                  : { ...set, [field]: value }
              ),
            }
      )
    );
  }

  function saveWorkout() {
    const day = plan.find((item) => item.id === selectedDay);
    if (!day || workout.length === 0) return;

    const newLog: WorkoutLog = {
      id: crypto.randomUUID(),
      date,
      dayName: day.name,
      exercises: workout,
    };

    setLogs((previous) => [newLog, ...previous]);
    setSelectedDay("");
    setWorkout([]);
    setMessage("Training wurde gespeichert.");
    setTimeout(() => setMessage(""), 3000);
  }

  function updateSavedSet(
    logId: string,
    exerciseIndex: number,
    setIndex: number,
    field: keyof WorkoutSet,
    value: string | boolean
  ) {
    setLogs((previous) =>
      previous.map((log) =>
        log.id !== logId
          ? log
          : {
              ...log,
              exercises: log.exercises.map((exercise, index) =>
                index !== exerciseIndex
                  ? exercise
                  : {
                      ...exercise,
                      sets: exercise.sets.map((set, currentSet) =>
                        currentSet !== setIndex
                          ? set
                          : { ...set, [field]: value }
                      ),
                    }
              ),
            }
      )
    );
  }

  function deleteLog(logId: string) {
    if (!confirm("Möchtest du diese Trainingseinheit wirklich löschen?")) {
      return;
    }

    setLogs((previous) => previous.filter((log) => log.id !== logId));

    if (expandedLog === logId) setExpandedLog(null);
    if (editingLog === logId) setEditingLog(null);
  }

  function toggleLog(logId: string) {
    setExpandedLog((previous) => (previous === logId ? null : logId));
    setEditingLog(null);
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
      <div className="mx-auto max-w-3xl space-y-8">
        <Link
          href="/"
          className="inline-flex items-center gap-2 text-sm text-[#8B9AA7] hover:text-white"
        >
          <ArrowLeft size={17} />
          Zurück zur Übersicht
        </Link>

        <header>
          <div className="mb-2 flex items-center gap-2 text-[#38D9D0]">
            <Dumbbell size={22} />
            <span className="text-sm font-semibold tracking-widest">
              APEX TRAINING
            </span>
          </div>
          <h1 className="text-3xl font-bold">Trainingseinheit</h1>
          <p className="mt-2 text-sm text-[#8B9AA7]">
            Erfasse deine Trainingseinheiten und behalte deine Entwicklung im Blick.
          </p>
        </header>

        {message && (
          <div className="rounded-xl border border-[#38D9D0]/30 bg-[#38D9D0]/10 p-3 text-sm text-[#38D9D0]">
            {message}
          </div>
        )}

        <section className="space-y-4 rounded-2xl border border-white/10 bg-[#111923] p-4">
          <h2 className="text-xl font-semibold">Neues Training</h2>

          {plan.length === 0 ? (
            <p className="text-sm text-[#8B9AA7]">
              Du hast noch keinen Trainingsplan erstellt.
              <Link
                href="/training/plan"
                className="ml-1 text-[#38D9D0] underline"
              >
                Zum Trainingsplan
              </Link>
            </p>
          ) : (
            <>
              <label className="block text-sm text-[#8B9AA7]">
                Trainingstag auswählen
              </label>
              <select
                value={selectedDay}
                onChange={(event) => selectTrainingDay(event.target.value)}
                className="w-full rounded-xl border border-white/10 bg-[#090D12] p-3 text-white"
              >
                <option value="">Trainingstag auswählen</option>
                {plan.map((day) => (
                  <option key={day.id} value={day.id}>
                    {day.name}
                  </option>
                ))}
              </select>

              {selectedDay && (
                <>
                  <label className="block text-sm text-[#8B9AA7]">
                    Trainingsdatum
                  </label>
                  <input
                    type="date"
                    value={date}
                    onChange={(event) => setDate(event.target.value)}
                    className="w-full rounded-xl border border-white/10 bg-[#090D12] p-3 text-white"
                  />

                  <div className="space-y-4">
                    {workout.map((exercise, exerciseIndex) => (
                      <div
                        key={exercise.exerciseId}
                        className="rounded-xl border border-white/10 p-3"
                      >
                        <h3 className="mb-3 font-semibold">{exercise.name}</h3>

                        {exercise.sets.map((set, setIndex) => (
                          <div
                            key={setIndex}
                            className="mb-3 grid grid-cols-2 gap-2 rounded-lg bg-[#090D12] p-3"
                          >
                            <div className="col-span-2 text-xs font-semibold text-[#38D9D0]">
                              Satz {setIndex + 1}
                            </div>

                            <div className="text-xs text-[#8B9AA7]">
                              Geplant: {formatWeight(set.plannedWeight)}
                            </div>
                            <div className="text-xs text-[#8B9AA7]">
                              Ziel: {set.targetReps} Wdh.
                            </div>

                            <label className="text-xs text-[#8B9AA7]">
                              Gewicht (kg)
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
                                className="mt-1 w-full rounded-lg border border-white/10 bg-[#111923] p-2 text-sm text-white"
                              />
                            </label>

                            <label className="text-xs text-[#8B9AA7]">
                              Erreichte Wdh.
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
                                className="mt-1 w-full rounded-lg border border-white/10 bg-[#111923] p-2 text-sm text-white"
                              />
                            </label>

                            <label className="col-span-2 flex items-center gap-2 text-sm">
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
                                className="accent-[#38D9D0]"
                              />
                              Satz abgeschlossen
                            </label>
                          </div>
                        ))}
                      </div>
                    ))}
                  </div>

                  <button
                    onClick={saveWorkout}
                    className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#38D9D0] p-3 font-bold text-[#090D12]"
                  >
                    <Save size={18} />
                    Training speichern
                  </button>
                </>
              )}
            </>
          )}
        </section>

        <section className="space-y-4">
          <div>
            <h2 className="text-xl font-semibold">Trainingshistorie</h2>
            <p className="mt-1 text-sm text-[#8B9AA7]">
              {logs.length} gespeicherte Trainingseinheiten
            </p>
          </div>

          {logs.length === 0 ? (
            <div className="rounded-2xl border border-white/10 bg-[#111923] p-5 text-sm text-[#8B9AA7]">
              Hier erscheinen deine gespeicherten Trainingseinheiten.
            </div>
          ) : (
            <div className="space-y-3">
              {logs.map((log) => (
                <div
                  key={log.id}
                  className="overflow-hidden rounded-2xl border border-white/10 bg-[#111923]"
                >
                  <button
                    onClick={() => toggleLog(log.id)}
                    className="flex w-full items-center justify-between gap-3 p-4 text-left"
                  >
                    <div>
                      <div className="font-semibold">{log.dayName}</div>
                      <div className="mt-1 flex items-center gap-2 text-xs text-[#8B9AA7]">
                        <CalendarDays size={14} />
                        {formatDate(log.date)}
                        <span>·</span>
                        {log.exercises.length} Übungen
                      </div>
                    </div>
                    {expandedLog === log.id ? (
                      <ChevronUp size={20} />
                    ) : (
                      <ChevronDown size={20} />
                    )}
                  </button>

                  {expandedLog === log.id && (
                    <div className="space-y-4 border-t border-white/10 p-4">
                      <div className="flex flex-wrap gap-2">
                        <button
                          onClick={() =>
                            setEditingLog(
                              editingLog === log.id ? null : log.id
                            )
                          }
                          className="flex items-center gap-2 rounded-lg border border-[#38D9D0]/30 px-3 py-2 text-sm text-[#38D9D0]"
                        >
                          {editingLog === log.id ? (
                            <>
                              <X size={15} /> Bearbeiten beenden
                            </>
                          ) : (
                            <>
                              <Pencil size={15} /> Werte bearbeiten
                            </>
                          )}
                        </button>

                        <button
                          onClick={() => deleteLog(log.id)}
                          className="flex items-center gap-2 rounded-lg border border-red-500/30 px-3 py-2 text-sm text-red-400"
                        >
                          <Trash2 size={15} />
                          Training löschen
                        </button>
                      </div>

                      {log.exercises.map((exercise, exerciseIndex) => (
                        <div
                          key={`${log.id}-${exercise.exerciseId}`}
                          className="space-y-2"
                        >
                          <h3 className="font-semibold">{exercise.name}</h3>

                          {exercise.sets.map((set, setIndex) => (
                            <div
                              key={setIndex}
                              className="rounded-lg bg-[#090D12] p-3"
                            >
                              <div className="mb-2 flex items-center justify-between">
                                <span className="text-xs text-[#8B9AA7]">
                                  Satz {setIndex + 1}
                                </span>
                                {set.completed && (
                                  <span className="flex items-center gap-1 text-xs text-[#38D9D0]">
                                    <Check size={13} /> Abgeschlossen
                                  </span>
                                )}
                              </div>

                              {editingLog === log.id ? (
                                <div className="grid grid-cols-2 gap-2">
                                  <label className="text-xs text-[#8B9AA7]">
                                    Gewicht (kg)
                                    <input
                                      type="number"
                                      step="0.5"
                                      value={set.actualWeight}
                                      onChange={(event) =>
                                        updateSavedSet(
                                          log.id,
                                          exerciseIndex,
                                          setIndex,
                                          "actualWeight",
                                          event.target.value
                                        )
                                      }
                                      className="mt-1 w-full rounded-lg border border-white/10 bg-[#111923] p-2 text-sm text-white"
                                    />
                                  </label>

                                  <label className="text-xs text-[#8B9AA7]">
                                    Wiederholungen
                                    <input
                                      type="number"
                                      min="0"
                                      value={set.actualReps}
                                      onChange={(event) =>
                                        updateSavedSet(
                                          log.id,
                                          exerciseIndex,
                                          setIndex,
                                          "actualReps",
                                          event.target.value
                                        )
                                      }
                                      className="mt-1 w-full rounded-lg border border-white/10 bg-[#111923] p-2 text-sm text-white"
                                    />
                                  </label>

                                  <label className="col-span-2 flex items-center gap-2 text-sm text-white">
                                    <input
                                      type="checkbox"
                                      checked={set.completed}
                                      onChange={(event) =>
                                        updateSavedSet(
                                          log.id,
                                          exerciseIndex,
                                          setIndex,
                                          "completed",
                                          event.target.checked
                                        )
                                      }
                                      className="accent-[#38D9D0]"
                                    />
                                    Satz abgeschlossen
                                  </label>
                                </div>
                              ) : (
                                <div className="flex flex-wrap gap-x-5 gap-y-1 text-sm">
                                  <span>
                                    Gewicht:{" "}
                                    <strong>
                                      {set.actualWeight === ""
                                        ? "Nicht eingetragen"
                                        : formatWeight(Number(set.actualWeight))}
                                    </strong>
                                  </span>
                                  <span>
                                    Wiederholungen:{" "}
                                    <strong>
                                      {set.actualReps || "Nicht eingetragen"}
                                    </strong>
                                  </span>
                                </div>
                              )}

                              <div className="mt-2 text-xs text-[#8B9AA7]">
                                Ziel: {set.targetReps} Wdh. · Geplant:{" "}
                                {formatWeight(set.plannedWeight)}
                              </div>
                            </div>
                          ))}
                        </div>
                      ))}

                      {editingLog === log.id && (
                        <div className="flex items-center gap-2 text-xs text-[#38D9D0]">
                          <Check size={14} />
                          Änderungen werden automatisch gespeichert.
                        </div>
                      )}
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </section>
      </div>
    </main>
  );
}
