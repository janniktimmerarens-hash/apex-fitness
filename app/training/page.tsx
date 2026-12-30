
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

export default function TrainingPage() {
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

        <section className="grid gap-4 sm:grid-cols-3">
          <div className="glass-panel rounded-2xl p-5">
            <div className="mb-4 flex items-center justify-between">
              <span className="text-sm text-apex-muted">
                Trainingsplan
              </span>
              <ClipboardList className="text-apex-aqua" size={21} />
            </div>
            <p className="text-2xl font-black">Noch offen</p>
            <p className="mt-2 text-xs text-apex-muted">
              Dein persönlicher Plan wird hier angezeigt.
            </p>
          </div>

          <div className="glass-panel rounded-2xl p-5">
            <div className="mb-4 flex items-center justify-between">
              <span className="text-sm text-apex-muted">
                Einheiten
              </span>
              <Dumbbell className="text-apex-aqua" size={21} />
            </div>
            <p className="text-2xl font-black">0</p>
            <p className="mt-2 text-xs text-apex-muted">
              Dokumentierte Workouts
            </p>
          </div>

          <div className="glass-panel rounded-2xl p-5">
            <div className="mb-4 flex items-center justify-between">
              <span className="text-sm text-apex-muted">
                Entwicklung
              </span>
              <TrendingUp className="text-apex-aqua" size={21} />
            </div>
            <p className="text-2xl font-black">Noch keine Daten</p>
            <p className="mt-2 text-xs text-apex-muted">
              Fortschritte werden aus deinen Einträgen ermittelt.
            </p>
          </div>
        </section>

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
              Trainingsplan anlegen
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

        <section className="mt-8 glass-panel rounded-3xl p-6 sm:p-8">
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
                APEX soll später deine Trainingsdaten auswerten:
                Übungsauswahl, Trainingshäufigkeit, Entwicklung
                deiner Leistungen und Erholungsphasen. Die
                Einschätzungen sollen auf deinen tatsächlichen
                Einträgen beruhen.
              </p>
            </div>
          </div>
        </section>

        <section className="mt-8 rounded-2xl border border-apex-line bg-apex-panel p-5">
          <div className="flex items-center gap-3">
            <CalendarDays className="text-apex-aqua" size={21} />
            <h2 className="font-bold">Trainingsverlauf</h2>
          </div>
          <p className="mt-3 text-sm text-apex-muted">
            Hier erscheinen später deine gespeicherten
            Trainingseinheiten in chronologischer Reihenfolge.
          </p>
        </section>
      </div>
    </main>
  );
}
