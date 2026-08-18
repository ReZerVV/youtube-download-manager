import { useState, type JSX } from "react";
import { NavLink, Outlet, useLocation } from "react-router-dom";
import { Download, Settings } from "lucide-react";
import { Button } from "@/shared/ui/components/ui/button";
import { Container } from "@/shared/ui/components/Container";
import { SearchBar } from "@/pages/home/ui/SearchBar";
import { Logo } from "@/shared/ui/components/Logo";

export interface LayoutContext {
  searchQuery: string;
  setSearchQuery: (value: string) => void;
}

const NAV_ITEMS = [
  { to: "/downloads", label: "Загрузки", icon: Download, end: false },
  { to: "/settings", label: "Настройки", icon: Settings, end: false },
] as const;

export function AppLayout(): JSX.Element {
  const location = useLocation();
  const [searchQuery, setSearchQuery] = useState("");

  return (
    <div className="flex min-h-svh flex-col bg-muted/30">
      <header className="sticky top-0 z-10 flex h-14 shrink-0 items-center gap-4 border-b bg-background px-4">
        <Container className="flex items-center justify-between">
          <NavLink to="/" end className="flex items-center gap-2 shrink-0">
            <div className="flex size-8 items-center justify-center rounded-lg text-primary-foreground">
              <Logo />
            </div>
            <span className="text-sm font-semibold">MarinaTube</span>
          </NavLink>

          <div className="w-md">
            <SearchBar value={searchQuery} onChange={setSearchQuery} />
          </div>

          <nav className="flex items-center gap-1">
            {NAV_ITEMS.map((item) => {
              const isActive = item.end
                ? location.pathname === item.to
                : location.pathname.startsWith(item.to);

              return (
                <Button
                  key={item.to}
                  asChild
                  variant={isActive ? "secondary" : "link"}
                  size="sm"
                  className="gap-2"
                >
                  <NavLink to={item.to} end={item.end}>
                    <item.icon className="size-4" />
                    {item.label}
                  </NavLink>
                </Button>
              );
            })}
          </nav>
        </Container>
      </header>

      <main className="flex flex-1">
        <Container className="flex-1 py-6">
          <Outlet
            context={{ searchQuery, setSearchQuery } satisfies LayoutContext}
          />
        </Container>
      </main>
    </div>
  );
}
