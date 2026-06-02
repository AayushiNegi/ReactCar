"use client";

import { Heart } from "lucide-react";
import { useFavorites } from "@/store/favorites";
import { useHydrated } from "@/hooks/use-hydrated";

export function FavoriteButton({
  id,
  className = "",
}: {
  id: string;
  className?: string;
}) {
  const toggle = useFavorites((s) => s.toggle);
  const active = useFavorites((s) => s.ids.includes(id));
  const hydrated = useHydrated();
  const isOn = hydrated && active;

  return (
    <button
      type="button"
      aria-label={isOn ? "Remove from favorites" : "Add to favorites"}
      aria-pressed={isOn}
      onClick={(e) => {
        e.preventDefault();
        e.stopPropagation();
        toggle(id);
      }}
      className={`grid h-9 w-9 place-items-center rounded-full bg-white/90 shadow-sm backdrop-blur transition hover:scale-110 dark:bg-slate-900/90 ${className}`}
    >
      <Heart
        className={`h-5 w-5 transition ${
          isOn ? "fill-rose-500 text-rose-500" : "text-slate-500"
        }`}
      />
    </button>
  );
}
