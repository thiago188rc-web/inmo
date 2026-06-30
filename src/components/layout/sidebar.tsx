"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { motion } from "framer-motion";
import {
  LayoutDashboard,
  Users,
  Building2,
  Calendar,
  ListChecks,
  Settings,
  ChevronDown,
} from "lucide-react";

const navItems = [
  { href: "/dashboard",    label: "Dashboard",    icon: LayoutDashboard },
  { href: "/clientes",     label: "Clientes",     icon: Users           },
  { href: "/propiedades",  label: "Propiedades",  icon: Building2       },
  { href: "/agenda",       label: "Agenda",       icon: Calendar        },
  { href: "/seguimientos", label: "Seguimientos", icon: ListChecks      },
];

function SidebarItem({
  isActive,
  icon: Icon,
  label,
}: {
  isActive: boolean;
  icon: React.ElementType;
  label: string;
}) {
  return (
    <motion.div
      whileHover={{ x: isActive ? 0 : 2 }}
      transition={{ type: "spring", stiffness: 320, damping: 28 }}
      className="relative flex h-9 items-center gap-3 rounded-lg px-3 cursor-pointer overflow-hidden"
      style={{ backgroundColor: isActive ? "var(--gold-soft)" : "transparent" }}
      onMouseEnter={(e) => {
        if (!isActive) (e.currentTarget as HTMLElement).style.backgroundColor = "var(--surface-3)";
      }}
      onMouseLeave={(e) => {
        if (!isActive) (e.currentTarget as HTMLElement).style.backgroundColor = "transparent";
      }}
    >
      {isActive && (
        <motion.span
          layoutId="sidebar-active-line"
          className="absolute left-0 top-1.5 bottom-1.5 w-[2.5px] rounded-r-full"
          style={{ background: "linear-gradient(to bottom, var(--gold-hover), var(--gold-active))" }}
          transition={{ type: "spring", stiffness: 350, damping: 30 }}
        />
      )}

      <Icon
        className="h-[18px] w-[18px] shrink-0"
        strokeWidth={isActive ? 2 : 1.75}
        style={{ color: isActive ? "var(--gold)" : "var(--text-3)" }}
      />
      <span
        className="text-[13.5px]"
        style={{
          color: isActive ? "var(--text-1)" : "var(--text-2)",
          fontWeight: isActive ? 600 : 500,
        }}
      >
        {label}
      </span>
    </motion.div>
  );
}

export function Sidebar() {
  const pathname = usePathname();

  return (
    <motion.aside
      initial={{ x: -20, opacity: 0 }}
      animate={{ x: 0, opacity: 1 }}
      transition={{ duration: 0.35, ease: [0.25, 0.46, 0.45, 0.94] }}
      className="fixed inset-y-0 left-0 z-50 flex w-60 flex-col"
      style={{
        backgroundColor: "var(--surface-1)",
        borderRight: "1px solid var(--border-subtle)",
      }}
    >
      {/* Logo */}
      <div className="flex h-16 shrink-0 items-center gap-2.5 px-5">
        <div
          className="flex h-8 w-8 shrink-0 items-center justify-center rounded-[9px]"
          style={{
            background: "linear-gradient(135deg, var(--gold-hover), var(--gold-active))",
            boxShadow: "inset 0 1px 1px rgba(255,255,255,0.18), var(--glow-gold)",
          }}
        >
          <Building2 className="h-[18px] w-[18px]" strokeWidth={2} style={{ color: "var(--on-gold)" }} />
        </div>
        <div className="flex items-baseline gap-1.5">
          <span
            className="text-[16px] font-bold"
            style={{ color: "var(--text-1)", letterSpacing: "-0.02em" }}
          >
            DOUP
          </span>
          <span className="text-[11px] font-semibold tracking-wide" style={{ color: "var(--text-3)" }}>
            CRM
          </span>
        </div>
      </div>

      {/* Navigation */}
      <nav className="flex flex-1 flex-col overflow-y-auto scrollbar-hide px-3 py-2">
        <div className="flex flex-col gap-1">
          {navItems.map((item) => {
            const isActive =
              pathname === item.href || pathname.startsWith(item.href + "/");
            return (
              <Link key={item.href} href={item.href}>
                <SidebarItem isActive={isActive} icon={item.icon} label={item.label} />
              </Link>
            );
          })}
        </div>
      </nav>

      {/* Bottom */}
      <div className="shrink-0 px-3 pb-4 pt-2">
        <Link href="/configuracion">
          <SidebarItem isActive={false} icon={Settings} label="Configuración" />
        </Link>

        {/* User chip */}
        <div
          className="mt-2 flex items-center gap-3 rounded-lg px-3 py-2.5 cursor-pointer"
          style={{
            border: "1px solid var(--border-subtle)",
            transition: "background-color 150ms ease, border-color 150ms ease",
          }}
          onMouseEnter={(e) => {
            const el = e.currentTarget as HTMLElement;
            el.style.backgroundColor = "var(--surface-3)";
            el.style.borderColor = "var(--border)";
          }}
          onMouseLeave={(e) => {
            const el = e.currentTarget as HTMLElement;
            el.style.backgroundColor = "transparent";
            el.style.borderColor = "var(--border-subtle)";
          }}
        >
          <div
            className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-[11px] font-bold"
            style={{
              background: "linear-gradient(135deg, var(--gold-hover), var(--gold-active))",
              color: "var(--on-gold)",
              boxShadow: "0 0 0 1.5px var(--gold-line)",
            }}
          >
            AG
          </div>
          <div className="min-w-0 flex-1">
            <p className="truncate text-[12.5px] font-semibold" style={{ color: "var(--text-1)" }}>
              Andrés García
            </p>
            <p className="truncate text-[11px]" style={{ color: "var(--text-3)" }}>
              Gerente Comercial
            </p>
          </div>
          <ChevronDown className="h-3.5 w-3.5 shrink-0" strokeWidth={1.75} style={{ color: "var(--text-3)" }} />
        </div>
      </div>
    </motion.aside>
  );
}
