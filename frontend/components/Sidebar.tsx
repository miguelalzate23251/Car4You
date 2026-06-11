"use client";
import React, { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Search,
  Clock,
  FileText,
  User,
  PlusSquare,
  List,
  Truck,
  BarChart2,
  Users,
  ChevronDown,
  Zap,
} from "lucide-react";

type SubItem = {
  label: string;
  href: string;
};

type Item = {
  label: string;
  href: string;
  icon?: string;
  subItems?: SubItem[];
};

const ICONS: Record<string, React.ElementType> = {
  Search,
  Clock,
  FileText,
  User,
  PlusSquare,
  List,
  Truck,
  BarChart2,
  Users,
};

export default function Sidebar({ items }: { items: Item[] }) {
  const pathname = usePathname();
  const [expandedItems, setExpandedItems] = useState<Set<string>>(new Set());

  const toggleExpand = (label: string) => {
    const newExpanded = new Set(expandedItems);
    if (newExpanded.has(label)) {
      newExpanded.delete(label);
    } else {
      newExpanded.add(label);
    }
    setExpandedItems(newExpanded);
  };

  const isActive = (href: string): boolean => {
    if (!pathname) return false;
    return pathname === href;
  };

  const hasActiveSubroute = (item: Item): boolean => {
    if (!item.subItems) return false;
    return item.subItems.some((sub) => pathname === sub.href);
  };

  const shouldExpand = (item: Item): boolean => {
    return expandedItems.has(item.label) || hasActiveSubroute(item);
  };

  return (
    <aside className="w-72 shrink-0 border-r border-(--border) bg-gradient-to-b from-(--surface) to-(--bg) sticky top-0 h-screen overflow-y-auto flex flex-col">
      {/* Logo Section */}
      <div className="p-6 border-b border-(--border)/50">
        <div className="flex items-center gap-3 group cursor-pointer">
          <div className="h-12 w-12 rounded-xl flex items-center justify-center text-white font-bold text-lg shadow-lg shadow-(--accent-600)/40 group-hover:shadow-(--accent-600)/60 transition-all duration-300 group-hover:scale-110" style={{ background: "var(--gradient-route)" }}>
            C4
          </div>
          <div>
            <div
              className="text-base font-bold text-(--text)"
              style={{ fontFamily: "var(--font-display)", letterSpacing: "-0.03em" }}
            >
              Car4You
            </div>
            <div className="text-xs text-(--text-subtle) font-medium">Admin Panel</div>
          </div>
        </div>
      </div>

      {/* Navigation */}
      <nav className="flex-1 p-4 space-y-1.5 overflow-y-auto">
        {items && items.length > 0 ? (
          items.map((item) => {
            const active = isActive(item.href);
            const isExpanded = shouldExpand(item);
            const hasSubItems = item.subItems && item.subItems.length > 0;
            const Icon = item.icon ? ICONS[item.icon] : null;

            if (hasSubItems) {
              return (
                <div key={item.label}>
                  <button
                    onClick={() => toggleExpand(item.label)}
                    className={`w-full group flex items-center justify-between gap-3 rounded-xl px-4 py-3 text-sm font-semibold transition-all duration-200 ${
                      isExpanded
                        ? "bg-gradient-to-r from-(--accent-600)/20 to-(--violet-500)/10 text-(--accent-400) border border-(--accent-500)/40 shadow-lg shadow-(--accent-600)/10"
                        : "text-(--text-secondary) hover:text-(--text) hover:bg-(--bg-tertiary)/60 hover:border hover:border-(--border)"
                    }`}
                  >
                    <div className="flex items-center gap-3 flex-1 min-w-0">
                      {Icon && (
                        <Icon
                          className={`h-5 w-5 flex-shrink-0 transition-colors duration-200 ${
                            isExpanded
                              ? "text-(--accent-500)"
                              : "text-(--text-secondary) group-hover:text-(--accent-500)"
                          }`}
                        />
                      )}
                      <span className="truncate">{item.label}</span>
                    </div>
                    <ChevronDown
                      className={`h-4 w-4 flex-shrink-0 transition-transform duration-300 ${
                        isExpanded ? "rotate-180 text-(--accent-500)" : "text-(--text-secondary)"
                      }`}
                    />
                  </button>

                  {isExpanded && item.subItems && (
                    <div className="mt-2 space-y-1 pl-4 border-l-2 border-(--accent-500)/30 animate-fade-in">
                      {item.subItems.map((subItem) => {
                        const subActive = pathname === subItem.href;
                        return (
                          <Link
                            key={subItem.href}
                            href={subItem.href}
                            className={`flex items-center gap-3 rounded-lg px-4 py-2.5 text-sm transition-all duration-200 ${
                              subActive
                                ? "bg-gradient-to-r from-(--accent-500)/30 to-(--violet-500)/20 text-(--accent-300) font-semibold border border-(--accent-500)/50 shadow-md shadow-(--accent-600)/10"
                                : "text-(--text-secondary) hover:text-(--accent-400) hover:bg-(--bg-tertiary)/40"
                            }`}
                          >
                            <div
                              className={`w-2 h-2 rounded-full transition-all ${
                                subActive
                                  ? "bg-(--accent-500) shadow-lg shadow-(--accent-500)/50"
                                  : "bg-(--text-subtle)"
                              }`}
                            />
                            <span className="truncate">{subItem.label}</span>
                          </Link>
                        );
                      })}
                    </div>
                  )}
                </div>
              );
            }

            return (
              <Link
                key={item.href}
                href={item.href}
                className={`group flex items-center gap-3 rounded-xl px-4 py-3 text-sm font-semibold transition-all duration-200 ${
                  active
                    ? "bg-gradient-to-r from-(--accent-600)/20 to-(--violet-500)/10 text-(--accent-400) border border-(--accent-500)/40 shadow-lg shadow-(--accent-600)/10"
                    : "text-(--text-secondary) hover:text-(--text) hover:bg-(--bg-tertiary)/60 hover:border hover:border-(--border)"
                }`}
              >
                {Icon && (
                  <Icon
                    className={`h-5 w-5 transition-colors duration-200 ${
                      active
                        ? "text-(--accent-500)"
                        : "text-(--text-secondary) group-hover:text-(--accent-500)"
                    }`}
                  />
                )}
                <span className="truncate">{item.label}</span>
              </Link>
            );
          })
        ) : (
          <p className="text-(--text-subtle) text-sm px-4 py-3">No items disponibles</p>
        )}
      </nav>

      {/* Help Section */}
      <div className="p-4 border-t border-(--border)/50">
        <div className="rounded-xl border border-(--accent-500)/30 bg-gradient-to-br from-(--accent-600)/10 to-(--violet-500)/5 p-4 space-y-3">
          <div className="flex items-center gap-2">
            <Zap className="h-5 w-5 text-(--accent-500)" />
            <p className="text-sm font-semibold text-(--accent-400)">¿Necesitas ayuda?</p>
          </div>
          <p className="text-xs text-(--text-secondary) leading-relaxed">
            Contacta a nuestro equipo de soporte disponible 24/7
          </p>
          <a
            href="mailto:soporte@car4you.com"
            className="block w-full px-3 py-2 rounded-lg bg-(--accent-600)/20 text-(--accent-400) text-xs font-semibold text-center hover:bg-(--accent-600)/30 transition-colors duration-200 border border-(--accent-500)/40 hover:border-(--accent-500)/60"
          >
            Contactar Soporte
          </a>
        </div>
      </div>
    </aside>
  );
}
