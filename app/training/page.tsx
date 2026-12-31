
"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  CalendarDays,
  ChevronRight,
  ClipboardList,
  Dumbbell,
  Plus,
  Target,
  TrendingUp,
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

export default function TrainingPage() {
  const [plan, setPlan] = useState<TrainingDay[]>([]);
  const [logs, setLogs] = useState<WorkoutLog[]>([]);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    try {
      const savedPlan = localStorage.getItem("apex-training-plan-v1");
      const savedLogs = localStorage.getItem("apex-workout-logs-v1");

      if (savedPlan) {
        const parsedPlan = JSON.parse(savedPlan);
        if (Array.isArray(parsedPlan)) {
          setPlan(parsedPlan);
        }
      }

      if (savedLogs) {
        const parsedLogs = JSON.parse(savedLogs);
        if (Array.isArray(parsedLogs)) {
          setLogs(parsedLogs);
        }
      }
    } catch (error) {
      console.error("Trainingsdaten konnten nicht geladen werden:", error);
    } finally {
      setLoaded(true);
    }
  }, []);

  const exerciseCount = plan.reduce(
    (total, day) => total + (day.exercises?.length || 0),
    0
  );

  const completedSets = (log: WorkoutLog) =>
    log.exercises?.reduce(
      (total, exercise) =>
        total +
        (exercise.sets?.filter((set) => set.completed).length || 0),
      0
    ) || 0;

  const getExerciseCount = (log: WorkoutLog) =>
    log.exercises?.length || 0;

  const formatDate = (date: string) => {
    if (!date) return "Datum unbekannt";

    const parsedDate = new Date(`${date.slice(0, 10)}T12:00:00`);

    if (Number.isNaN(parsedDate.getTime())) {
      return date;
    }

    return parsedDate.toLocaleDateString("de-DE", {
      day: "2-digit",
      month: "long",
      year: "numeric",
    });
  };

  const recentLogs = logs.slice(0, 5);

  return (
    <main className="min-h-screen px-4 py-8 sm:px-8 lg:px-12">
      <div className="mx-auto max-w-7xl">
        <Link
          href="/"
          className="mb-8 inline-flex items-center gap-2 text-sm text-apex-muted transition hover:text-apex-aqua"
        >
          <ArrowLeft size={17} />
          Zurück zum Dashboard
        </Link>

        <header className="mb-8">
          <p className="text-xs font-bold tracking-[0.25em] text-apex-aqua">
            DEIN PERSÖNLICHER TRAININGSBEREICH
          </p>
          <h1 className="mt-2 text-4xl font-black sm:text-5xl">
            Training<span className="text-apex-aqua">.</span>
          </h1>
          <p className="mt-3 max-w-2xl text-sm leading-7 text-apex-muted sm:text-base">
            Plane deine Workouts, dokumentiere deine Übungen und
            behalte deine Trainingsentwicklung im Blick.
          </p>
        </header>

        {/* ÜBERSICHT */}
        <section className="grid gap-4 sm:grid-cols-3">
          <Link
            href="/training/plan"
            className="glass-panel rounded-2xl p-5 transition hover:border-apex-aqua/40"
          >
            <div className="mb-4 flex items-center justify-between">
              <span className="text-sm text-apex-muted">
                Trainingsplan
              </span>
              <ClipboardList className="text-apex-aqua" size={21} />
            </div>

            <p className="text-2xl font-black">
              {!loaded
                ? "..."
                : plan.length === 0
                ? "Noch offen"
                : `${plan.length} Trainingstage`}
            </p>

            <p className="mt-2 text-xs text-apex-muted">
              {!loaded
                ? "Daten werden geladen."
                : `${exerciseCount} Übungen in deinem Plan`}
            </p>
          </Link>

          <Link
            href="/training/workout"
            className="glass-panel rounded-2xl p-5 transition hover:border-apex-aqua/40"
          >
            <div className="mb-4 flex items-center justify-between">
              <span className="text-sm text-apex-muted">
                Einheiten
              </span>
              <Dumbbell className="text-apex-aqua" size={21} />
            </div>

            <p className="text-2xl font-black tabular-nums">
              {loaded ? logs.length : "..."}
            </p>

            <p className="mt-2 text-xs text-apex-muted">
              Dokumentierte Workouts
            </p>
          </Link>

          <Link
            href="/training/analysis"
            className="glass-panel rounded-2xl p-5 transition hover:border-apex-aqua/40"
          >
            <div className="mb-4 flex items-center justify-between">
              <span className="text-sm text-apex-muted">
                Entwicklung
              </span>
              <TrendingUp className="text-apex-aqua" size={21} />
            </div>

            <p className="text-2xl font-black">
              {!loaded
                ? "..."
                : logs.length === 0
                ? "Noch keine Daten"
                : "Analyse öffnen"}
            </p>

            <p className="mt-2 text-xs text-apex-muted">
              Gewichte, Wiederholungen und Fortschritte ansehen
            </p>
          </Link>
        </section>

        {/* TRAININGSPLAN UND WORKOUT */}
        <section className="mt-8 grid gap-5 lg:grid-cols-2">
          <div className="glass-panel rounded-3xl p-6 sm:p-8">
            <div className="mb-5 flex h-12 w-12 items-center justify-center rounded-xl bg-apex-aqua/10 text-apex-aqua">
              <ClipboardList size={25} />
            </div>

            <p className="text-xs font-bold tracking-[0.2em] text-apex-aqua">
              DEINE GRUNDLAGE
            </p>

            <h2 className="mt-2 text-2xl font-bold">
              Trainingsplan erstellen
            </h2>

            <p className="mt-3 text-sm leading-7 text-apex-muted">
              Lege deine Trainingstage fest und füge Übungen mit
              Sätzen und Wiederholungsbereichen hinzu. Du kannst
              deinen bestehenden Trainingsplan übernehmen.
            </p>

            <Link
              href="/training/plan"
              className="mt-6 inline-flex items-center gap-2 rounded-xl bg-apex-aqua px-5 py-3 text-sm font-bold text-apex-bg transition hover:brightness-110"
            >
              <Plus size={18} />
              Trainingsplan öffnen
            </Link>
          </div>

          <div className="glass-panel rounded-3xl p-6 sm:p-8">
            <div className="mb-5 flex h-12 w-12 items-center justify-center rounded-xl bg-apex-aqua/10 text-apex-aqua">
              <Dumbbell size={25} />
            </div>

            <p className="text-xs font-bold tracking-[0.2em] text-apex-aqua">
              TRAINING DOKUMENTIEREN
            </p>

            <h2 className="mt-2 text-2xl font-bold">
              Workout erfassen
            </h2>

            <p className="mt-3 text-sm leading-7 text-apex-muted">
              Halte fest, welche Übungen du tatsächlich gemacht
              hast, wie viele Sätze und Wiederholungen du geschafft
              hast und welche Gewichte du verwendet hast.
            </p>

            <Link
              href="/training/workout"
              className="mt-6 inline-flex items-center gap-2 rounded-xl border border-apex-line px-5 py-3 text-sm font-bold text-apex-text transition hover:border-apex-aqua hover:text-apex-aqua"
            >
              Workout starten
              <ChevronRight size={18} />
            </Link>
          </div>
        </section>

        {/* TRAININGSCOACH / ANALYSE */}
        <Link
          href="/training/analysis"
          className="group mt-8 block glass-panel rounded-3xl p-6 transition hover:border-apex-aqua/40 sm:p-8"
        >
          <div className="flex items-start gap-4">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-apex-aqua/10 text-apex-aqua">
              <Target size={23} />
            </div>

            <div className="flex-1">
              <p className="text-xs font-bold tracking-[0.2em] text-apex-aqua">
                DEIN TRAININGSCOACH
              </p>

              <h2 className="mt-1 text-xl font-bold">
                Training verstehen statt nur abhaken
              </h2>

              <p className="mt-3 text-sm leading-7 text-apex-muted">
                Analysiere deine Trainingsdaten und erkenne, wie
                sich deine Leistungen entwickeln. Vergleiche
                Gewichte und Wiederholungen und behalte deine
                Trainingsentwicklung im Blick.
              </p>

              <div className="mt-5 inline-flex items-center gap-2 text-sm font-bold text-apex-aqua">
                Zur Trainingsanalyse
                <ChevronRight
                  size={18}
                  className="transition group-hover:translate-x-1"
                />
              </div>
            </div>
          </div>
        </Link>

        {/* TRAININGSVERLAUF */}
        <section className="mt-8 rounded-3xl border border-apex-line bg-apex-panel p-5 sm:p-7">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <CalendarDays className="text-apex-aqua" size={21} />
              <h2 className="font-bold">Trainingsverlauf</h2>
            </div>

            <Link
              href="/training/workout"
              className="inline-flex items-center gap-1 text-sm font-semibold text-apex-aqua transition hover:brightness-125"
            >
              Alle Einheiten
              <ChevronRight size={17} />
            </Link>
          </div>

          {!loaded ? (
            <p className="mt-5 text-sm text-apex-muted">
              Trainingsverlauf wird geladen ...
            </p>
          ) : logs.length === 0 ? (
            <div className="mt-5 rounded-2xl border border-apex-line/70 bg-apex-bg/40 p-5">
              <p className="text-sm font-semibold">
                Noch keine Trainingseinheiten
              </p>
              <p className="mt-2 text-sm leading-6 text-apex-muted">
                Sobald du ein Workout speicherst, erscheint es
                automatisch hier in deinem Trainingsverlauf.
              </p>
              <Link
                href="/training/workout"
                className="mt-4 inline-flex items-center gap-2 text-sm font-bold text-apex-aqua"
              >
                Erstes Workout erfassen
                <ChevronRight size={17} />
              </Link>
            </div>
          ) : (
            <div className="mt-5 space-y-3">
              {recentLogs.map((log) => (
                <Link
                  key={log.id}
                  href="/training/workout"
                  className="flex items-center justify-between gap-3 rounded-2xl border border-apex-line/70 bg-apex-bg/40 p-4 transition hover:border-apex-aqua/40"
                >
                  <div className="min-w-0">
                    <p className="truncate font-bold">
                      {log.dayName || "Trainingseinheit"}
                    </p>

                    <p className="mt-1 text-xs text-apex-muted">
                      {formatDate(log.date)}
                    </p>

                    <p className="mt-2 text-xs text-apex-muted">
                      {getExerciseCount(log)} Übungen ·{" "}
                      {completedSets(log)} Sätze abgeschlossen
                    </p>
                  </div>

                  <ChevronRight
                    size={20}
                    className="shrink-0 text-apex-aqua"
                  />
                </Link>
              ))}
            </div>
          )}
        </section>
      </div>
    </main>
  );
}
