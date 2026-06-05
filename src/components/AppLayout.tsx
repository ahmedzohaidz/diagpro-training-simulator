import { ArrowRight, Home, Menu } from "lucide-react";
import type { ReactNode } from "react";
import { useState } from "react";
import { Sidebar } from "./Sidebar";
import type { PageKey } from "../types";

interface AppLayoutProps {
  currentPage: PageKey;
  title: string;
  description: string;
  children: ReactNode;
  onNavigate: (page: PageKey) => void;
}

export function AppLayout({ currentPage, title, description, children, onNavigate }: AppLayoutProps) {
  const [menuOpen, setMenuOpen] = useState(false);
  const isDashboard = currentPage === "dashboard";

  return (
    <div className="min-h-screen bg-brand-soft text-brand-ink">
      <Sidebar
        currentPage={currentPage}
        onNavigate={onNavigate}
        isOpen={menuOpen}
        onClose={() => setMenuOpen(false)}
      />

      <main className="min-h-screen px-4 py-4 sm:px-6 lg:pr-80">
        <div className="mx-auto max-w-7xl">
          <header className="mb-5 flex flex-col gap-4 rounded-lg border border-brand-line bg-white px-4 py-4 shadow-sm sm:px-5 lg:flex-row lg:items-center lg:justify-between">
            <div className="flex items-start gap-3">
              <button
                type="button"
                className="flex h-11 w-11 items-center justify-center rounded-lg border border-brand-line bg-white text-brand-black lg:hidden"
                onClick={() => setMenuOpen(true)}
                aria-label="فتح القائمة"
              >
                <Menu className="h-5 w-5" />
              </button>
              <div>
                <h1 className="text-2xl font-black leading-tight text-brand-black sm:text-3xl">{title}</h1>
                <p className="mt-1 max-w-3xl text-sm leading-6 text-neutral-600">{description}</p>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              {!isDashboard ? (
                <button
                  type="button"
                  onClick={() => onNavigate("dashboard")}
                  className="inline-flex items-center gap-2 rounded-lg border border-brand-line bg-white px-4 py-2 text-sm font-extrabold text-brand-black transition hover:bg-brand-soft"
                >
                  <Home className="h-4 w-4" />
                  لوحة التحكم
                </button>
              ) : null}
              <div className="inline-flex items-center gap-2 rounded-lg bg-brand-black px-4 py-2 text-sm font-extrabold text-white">
                <ArrowRight className="h-4 w-4" />
                افحص قبل التغيير
              </div>
            </div>
          </header>

          {children}
        </div>
      </main>
    </div>
  );
}
