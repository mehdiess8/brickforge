"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Blocks } from "lucide-react";
import { cn } from "@/lib/utils";
import { UserMenu } from "@/components/layout/user-menu";

interface TopNavProps {
  displayName: string;
  email: string;
}

const NAV_LINKS = [
  { href: "/dashboard", label: "Dashboard" },
] as const;

export function TopNav({ displayName, email }: TopNavProps) {
  const pathname = usePathname();

  return (
    <header className="sticky top-0 z-50 w-full border-b bg-card/95 backdrop-blur supports-[backdrop-filter]:bg-card/80">
      {/* LEGO multi-colored accent bar */}
      <div className="flex h-1.5 w-full">
        <div className="flex-1 bg-red-500" />
        <div className="flex-1 bg-yellow-400" />
        <div className="flex-1 bg-blue-500" />
        <div className="flex-1 bg-green-500" />
      </div>

      <div className="mx-auto flex h-14 max-w-7xl items-center justify-between px-4 sm:px-6">
        {/* Left: Logo */}
        <div className="flex items-center gap-6">
          <Link
            href="/dashboard"
            className="flex items-center gap-2 transition-opacity hover:opacity-80"
          >
            <Blocks className="h-6 w-6 text-lego-red" />
            <span className="text-lg font-extrabold tracking-tight">
              Brick<span className="text-lego-red">Forge</span>
            </span>
          </Link>

          {/* Nav links */}
          <nav className="hidden items-center gap-1 sm:flex">
            {NAV_LINKS.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                className={cn(
                  "rounded-lg px-3 py-1.5 text-sm font-medium transition-colors",
                  pathname === link.href || pathname.startsWith(`${link.href}/`)
                    ? "bg-primary/10 text-primary"
                    : "text-muted-foreground hover:bg-accent hover:text-foreground"
                )}
              >
                {link.label}
              </Link>
            ))}
          </nav>
        </div>

        {/* Right: User menu */}
        <UserMenu displayName={displayName} email={email} />
      </div>
    </header>
  );
}
