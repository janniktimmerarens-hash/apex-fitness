
import {
  Activity,
  ArrowRight,
  CalendarDays,
  ChevronRight,
  Dumbbell,
  HeartPulse,
  Plus,
  Target,
  TrendingUp,
  Utensils,
  Zap,
} from "lucide-react";

const quickActions = [
  {
    title: "Training starten",
    description: "Ein Workout erfassen",
    icon: Dumbbell,
    href: "#training",
  },
  {
    title: "Aktivität erfassen",
    description: "Fußball oder Sport eintragen",
    icon: Activity,
    href: "#activity",
  },
  {
    title: "Mahlzeit eintragen",
    description: "Deine Ernährung dokumentieren",
    icon: Utensils,
    href: "#nutrition",
  },
];

const overview = [
  {
    title: "Training",
    value: "0",
    unit: "Workouts",
    detail: "Noch keine Einträge",
    icon: Dumbbell,
  },
  {
    title: "Aktivitäten",
    value: "0",
    unit: "Einheiten",
    detail: "Noch keine Einträge",
    icon: HeartPulse,
  },
  {
    title: "Fortschritt",
    value: "–",
    unit: " ",
    detail: "Wird mit der Zeit sichtbar",
    icon: TrendingUp,
  },
];

export default function Dashboard() {
  return (
    <main className="min-h-screen px-4 py-6 sm:px-8 lg:px-12">
      <div className="mx-auto max-w-7xl">
        <header className="mb-10 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-apex-aqua text-apex-bg">
              <Zap size={25} strokeWidth={2.8} />
            </div>
            <div>
              <h1 className="text-2xl font-black tracking-[0.18em]">
                APEX
              </h1>
              <p className="text-[10px] tracking-[0.25em] text-apex-muted">
                PERSONAL FITNESS
              </p>
            </div>
          </div>

          <div className="rounded-full border border-apex-line px-3 py-2 text-xs text-apex-muted">
            DEIN COACH
          </div>
        </header>

        <section className="apex-grid relative overflow-hidden rounded-3xl border border-apex-line bg-apex-panel p-6 sm:p-10">
          <div className="relative z-10 max-w-2xl">
            <p className="mb-4 text-xs font-bold tracking-[0.25em] text-apex-aqua">
              DEIN PERSÖNLICHER FITNESS-BEREICH
            </p>

            <h2 className="text-4xl font-black leading-tight sm:text-6xl">
              Dein Training.
              <br />
              Dein Fortschritt.
              <br />
              <span className="text-apex-aqua">Dein nächstes Level.</span>
            </h2>

            <p className="mt-5 max-w-lg text-sm leading-7 text-apex-muted sm:text-base">
              Behalte deine Workouts, sportlichen Aktivitäten und
              Entwicklungen im Blick. APEX hilft dir, dein Training
              besser zu verstehen.
            </p>

            <a
              href="#training"
              className="mt-8 inline-flex items-center gap-3 rounded-xl bg-apex-aqua px-5 py-3 font-bold text-apex-bg transition hover:brightness-110"
            >
              Zum Training
              <ArrowRight size={18} />
            </a>
          </div>

          <div className="pointer-events-none absolute -right-12 -top-12 h-64 w-64 rounded-full border border-apex-aqua/10 sm:right-8 sm:top-8 sm:h-80 sm:w-80">
            <div className="absolute inset-8 rounded-full border border-apex-aqua/10" />
            <div className="absolute inset-16 rounded-full border border-apex-aqua/10" />
            <Zap
              className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 text-apex-aqua/20"
              size={100}
            />
          </div>
        </section>

        <section className="mt-10">
          <div className="mb-5 flex items-end justify-between">
            <div>
              <p className="text-xs font-bold tracking-[0.2em] text-apex-aqua">
                DEIN ÜBERBLICK
              </p>
              <h2 className="mt-1 text-2xl font-bold">Aktueller Stand</h2>
            </div>
            <CalendarDays className="text-apex-muted" size={22} />
          </div>

          <div className="grid gap-4 sm:grid-cols-3">
            {overview.map((item) => {
              const Icon = item.icon;

              return (
                <div
                  key={item.title}
                  className="glass-panel rounded-2xl p-5"
                >
                  <div className="mb-5 flex items-center justify-between">
                    <span className="text-sm text-apex-muted">
                      {item.title}
                    </span>
                    <Icon className="text-apex-aqua" size={21} />
                  </div>

                  <div className="flex items-baseline gap-2">
                    <span className="text-3xl font-black">
                      {item.value}
                    </span>
                    <span className="text-sm text-apex-muted">
                      {item.unit}
                    </span>
                  </div>

                  <p className="mt-2 text-xs text-apex-muted">
                    {item.detail}
                  </p>
                </div>
              );
            })}
          </div>
        </section>

        <section className="mt-10">
          <div className="mb-5">
            <p className="text-xs font-bold tracking-[0.2em] text-apex-aqua">
              SCHNELLZUGRIFF
            </p>
            <h2 className="mt-1 text-2xl font-bold">Was möchtest du tun?</h2>
          </div>

          <div className="grid gap-3 md:grid-cols-3">
            {quickActions.map((action) => {
              const Icon = action.icon;

              return (
                <a
                  key={action.title}
                  href={action.href}
                  className="glass-panel group flex items-center gap-4 rounded-2xl p-5 transition hover:border-apex-aqua/50"
                >
                  <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-apex-aqua/10 text-apex-aqua">
                    <Icon size={23} />
                  </div>

                  <div className="min-w-0 flex-1">
                    <h3 className="font-bold">{action.title}</h3>
                    <p className="mt-1 text-xs text-apex-muted">
                      {action.description}
                    </p>
                  </div>

                  <ChevronRight
                    className="text-apex-muted transition group-hover:translate-x-1 group-hover:text-apex-aqua"
                    size={19}
                  />
                </a>
              );
            })}
          </div>
        </section>

        <section className="mt-10 glass-panel rounded-2xl p-6">
          <div className="flex items-start gap-4">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-apex-aqua/10 text-apex-aqua">
              <Target size={23} />
            </div>
            <div className="flex-1">
              <p className="text-xs font-bold tracking-[0.2em] text-apex-aqua">
                DEIN FITNESS-COACH
              </p>
              <h2 className="mt-1 text-xl font-bold">
                Deine Trainingsanalyse
              </h2>
              <p className="mt-2 text-sm leading-6 text-apex-muted">
                Sobald du deine ersten Workouts dokumentierst, kann
                APEX deine Entwicklung auswerten und dir zeigen,
                welche Fortschritte du machst und wo du dein Training
                sinnvoll weiterentwickeln kannst.
              </p>
            </div>
          </div>
        </section>

        <footer className="mt-12 border-t border-apex-line py-6 text-center text-xs text-apex-muted">
          APEX PERSONAL FITNESS · BUILD YOUR NEXT LEVEL
        </footer>
      </div>
    </main>
  );
}
