"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { useState, useEffect } from "react";
import { Search } from "lucide-react";

const specialties = [
  "Cardiologist",
  "Gynecologist",
  "Orthopedic",
  "Dermatologist",
  "Neurologist",
  "Pediatrician",
  "Psychiatrist",
  "Ophthalmologist",
  "Dentist",
  "Urologist",
];

export default function DoctorFilter() {
  const router = useRouter();
  const searchParams = useSearchParams();

  const [search, setSearch] = useState(searchParams.get("search") || "");
  const [category, setCategory] = useState(searchParams.get("category") || "all");

  useEffect(() => {
    const params = new URLSearchParams();

    if (search) {
      params.set("search", search);
    }

    if (category && category !== "all") {
      params.set("category", category);
    }

    const delayDebounceFn = setTimeout(() => {
      const next = params.toString();
      const current = searchParams.toString();
      if (next !== current) {
        router.push(`/all-doctors${next ? `?${next}` : ""}`);
      }
    }, 300);

    return () => clearTimeout(delayDebounceFn);
  }, [search, category, router, searchParams]);

  return (
    <div className="mb-8 space-y-4">
      <div className="flex flex-wrap gap-2">
        <button
          type="button"
          onClick={() => setCategory("all")}
          className={`inline-flex min-h-11 items-center rounded-lg border px-3 text-sm font-medium transition-all duration-200 ${
            category === "all"
              ? "border-primary bg-primary text-white"
              : "border-border bg-card text-foreground hover:bg-secondary"
          }`}
        >
          All specialties
        </button>
        {specialties.map((item) => (
          <button
            key={item}
            type="button"
            onClick={() => setCategory(item)}
            className={`inline-flex min-h-11 items-center rounded-lg border px-3 text-sm font-medium transition-all duration-200 ${
              category === item
                ? "border-primary bg-primary text-white"
                : "border-border bg-card text-foreground hover:bg-secondary"
            }`}
          >
            {item}
          </button>
        ))}
      </div>

      <div className="flex flex-col gap-3 md:flex-row">
        <label className="relative flex-1">
          <span className="sr-only">Search doctor name</span>
          <Search className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <input
            type="text"
            placeholder="Search doctor name..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="h-12 w-full rounded-lg border border-input bg-card pl-11 pr-4 text-sm outline-none transition-[border-color,box-shadow] duration-200 focus:border-primary focus:ring-[3px] focus:ring-primary/20"
          />
        </label>

        <select
          value={category}
          onChange={(e) => setCategory(e.target.value)}
          className="h-12 rounded-lg border border-input bg-card px-4 text-sm outline-none transition-[border-color,box-shadow] duration-200 focus:border-primary focus:ring-[3px] focus:ring-primary/20 md:w-64"
        >
          <option value="all">All Specialties</option>
          {specialties.map((item) => (
            <option key={item} value={item}>
              {item}
            </option>
          ))}
        </select>
      </div>
    </div>
  );
}
