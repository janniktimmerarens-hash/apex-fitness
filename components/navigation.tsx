
import Link from "next/link";
import {
  Activity,
  BarChart3,
  CalendarDays,
  Dumbbell,
  LayoutDashboard,
  Utensils,
} from "lucide-react";

const navigationItems = [
  {
    label: "Dashboard",
    href: "/",
    icon: LayoutDashboard,
  },
  {
    label: "Training",
    href: "/training",
    icon: Dumbbell,
  },
  {
    label: "Aktivitäten",
    href: "/activities",
    icon: Activity,
  },
  {
    label: "Ernährung",
    href: "/nutrition",
    icon: Utensils,
  },
  {
    label: "Fortschritt",
    href: "/progress",
    icon: BarChart3,
  },
  {
    label: "Verlauf",
    href: "/history",
    icon: CalendarDays,
  },
];

export default function Navigation() {
  return (
    <nav className="w-full border-b border-apex-line bg-apex-panel/90">
      <div className="mx-auto max-w-7xl px-4 sm:px-8 lg:px-12">
        <div className="flex gap-2 overflow-x-auto py-3">
          {navigationItems.map((item, index) => {
            const Icon = item.icon;
            const active = index === 0;

            return (
              <Link
                key={item.href}
                href={item.href}
                className={`flex shrink-0 items-center gap-2 rounded-xl px-4 py-3 text-sm font-semibold transition ${
                  active
                    ? "bg-apex-aqua text-apex-bg"
                    : "text-apex-muted hover:bg-apex-raised hover:text-apex-text"
                }`}
              >
                <Icon size={17} />
                {item.label}
              </Link>
            );
          })}
        </div>
      </div>
    </nav>
  );
}
