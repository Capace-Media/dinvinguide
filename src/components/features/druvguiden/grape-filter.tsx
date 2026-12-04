"use client";
import { Button } from "@/components/ui/button";
import type { GrapeType } from "@/lib/api/grapes/grape-list-constants";

const FILTERS = [
  { type: undefined, label: "Alla", dot: null },
  { type: "grona-druvsorter", label: "Gröna", dot: "bg-green-600" },
  { type: "bla-druvsorter", label: "Blå", dot: "bg-indigo-800" },
] as const;

export default function GrapeFilter({
  value,
  onChange,
}: {
  value: GrapeType | undefined;
  onChange: (type: GrapeType | undefined) => void;
}) {
  return (
    <div role="group" aria-label="Visa druvor" className="flex flex-wrap gap-2">
      {FILTERS.map((filter) => {
        const selected = value === filter.type;
        return (
          <Button
            key={filter.label}
            variant={selected ? "default" : "outline"}
            className="rounded-full"
            aria-pressed={selected}
            onClick={() => onChange(filter.type)}
          >
            <span>
              {filter.label}
              <span className="max-md:sr-only"> druvor</span>
            </span>
          </Button>
        );
      })}
    </div>
  );
}
