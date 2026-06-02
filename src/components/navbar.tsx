"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Car, Heart } from "lucide-react";
import { useFavorites } from "@/store/favorites";
import { useHydrated } from "@/hooks/use-hydrated";

export function Navbar() {
  const pathname = usePathname();
  const count = useFavorites((s) => s.ids.length);
  const hydrated = useHydrated();

  return (
    <header className="sticky top-0 z-30 border-b border-slate-200/60 bg-background/80 backdrop-blur dark:border-slate-800">
      <nav className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3">
        <Link href="/" className="flex items-center gap-2 font-bold text-lg">
          <Car className="h-6 w-6 text-indigo-600" />
          <span>
            Car<span className="text-indigo-600">Hub</span>
          </span>
        </Link>

        <Link
          href="/favorites"
          className={`relative flex items-center gap-2 rounded-full px-4 py-2 text-sm font-medium transition ${
            pathname === "/favorites"
              ? "bg-indigo-600 text-white"
              : "hover:bg-slate-200/60 dark:hover:bg-slate-800"
          }`}
        >
          <Heart className="h-4 w-4" />
          Favorites
          {hydrated && count > 0 && (
            <span className="absolute -right-1 -top-1 flex h-5 min-w-5 items-center justify-center rounded-full bg-rose-500 px-1 text-xs font-bold text-white">
              {count}
            </span>
          )}
        </Link>
      </nav>
    </header>
  );
}
