"use client";

import { useState } from "react";
import { Search } from "lucide-react";

const SPECIALIZATIONS = [
  { value: "speech",        label: "Speech Therapy" },
  { value: "occupational",  label: "Occupational Therapy" },
  { value: "aba",           label: "ABA Therapy" },
  { value: "behavioral",    label: "Behavioral" },
  { value: "sensory",       label: "Sensory Integration" },
  { value: "educational",   label: "Special Education" },
  { value: "physiotherapy", label: "Physiotherapy" },
  { value: "cognitive",     label: "Cognitive Therapy" },
  { value: "play_therapy",  label: "Play Therapy" },
];

const LANGUAGES = [
  { value: "en", label: "English" }, { value: "hi", label: "Hindi" },
  { value: "ta", label: "Tamil" },   { value: "bn", label: "Bengali" },
  { value: "mr", label: "Marathi" }, { value: "te", label: "Telugu" },
  { value: "kn", label: "Kannada" }, { value: "ml", label: "Malayalam" },
];

export interface FilterState {
  specializations: string[];
  languages: string[];
  nameQuery: string;
}

interface TherapistFiltersProps {
  onChange: (filters: FilterState) => void;
}

export default function TherapistFilters({ onChange }: TherapistFiltersProps) {
  const [specializations, setSpecializations] = useState<string[]>([]);
  const [languages, setLanguages] = useState<string[]>([]);
  const [nameQuery, setNameQuery] = useState("");

  function toggleSpec(s: string) {
    const next = specializations.includes(s)
      ? specializations.filter((x) => x !== s)
      : [...specializations, s];
    setSpecializations(next);
    onChange({ specializations: next, languages, nameQuery });
  }

  function toggleLang(l: string) {
    const next = languages.includes(l)
      ? languages.filter((x) => x !== l)
      : [...languages, l];
    setLanguages(next);
    onChange({ specializations, languages: next, nameQuery });
  }

  function handleNameChange(e: React.ChangeEvent<HTMLInputElement>) {
    setNameQuery(e.target.value);
    onChange({ specializations, languages, nameQuery: e.target.value });
  }

  function clearAll() {
    setSpecializations([]);
    setLanguages([]);
    setNameQuery("");
    onChange({ specializations: [], languages: [], nameQuery: "" });
  }

  const hasFilters = specializations.length > 0 || languages.length > 0 || nameQuery;

  return (
    <div className="space-y-4 bg-card border border-border rounded-xl p-4">
      {/* Name search */}
      <div className="relative">
        <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" aria-hidden="true" />
        <input
          type="text"
          value={nameQuery}
          onChange={handleNameChange}
          placeholder="Search by name…"
          className="w-full rounded-xl border border-input bg-background pl-10 pr-4 py-2.5 text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-ring focus:border-transparent transition-all"
        />
      </div>

      {/* Specializations */}
      <div>
        <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wide mb-2">Specialization</p>
        <div className="flex flex-wrap gap-1.5">
          {SPECIALIZATIONS.map(({ value, label }) => (
            <button
              key={value}
              type="button"
              onClick={() => toggleSpec(value)}
              aria-pressed={specializations.includes(value)}
              className={`rounded-full border px-3 py-1 text-xs font-medium transition-all squishy-click ${
                specializations.includes(value)
                  ? "bg-primary text-primary-foreground border-primary"
                  : "bg-background text-muted-foreground border-border hover:border-primary hover:text-primary"
              }`}
            >
              {label}
            </button>
          ))}
        </div>
      </div>

      {/* Languages */}
      <div>
        <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wide mb-2">Language</p>
        <div className="flex flex-wrap gap-1.5">
          {LANGUAGES.map(({ value, label }) => (
            <button
              key={value}
              type="button"
              onClick={() => toggleLang(value)}
              aria-pressed={languages.includes(value)}
              className={`rounded-full border px-3 py-1 text-xs font-medium transition-all squishy-click ${
                languages.includes(value)
                  ? "bg-secondary text-secondary-foreground border-secondary"
                  : "bg-background text-muted-foreground border-border hover:border-secondary hover:text-secondary"
              }`}
            >
              {label}
            </button>
          ))}
        </div>
      </div>

      {hasFilters && (
        <button
          type="button"
          onClick={clearAll}
          className="text-xs text-muted-foreground hover:text-foreground transition-colors font-medium"
        >
          Clear all filters
        </button>
      )}
    </div>
  );
}
