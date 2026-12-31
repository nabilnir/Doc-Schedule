"use client";

import React, { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Search, Clock3, MapPin } from "lucide-react";

const specialties = [
  "Cardiologist",
  "Gynecologist",
  "Dermatologist",
  "Neurologist",
  "Pediatrician",
  "Orthopedic",
];

const Hero = () => {
  const router = useRouter();
  const [query, setQuery] = useState("");

  const handleSearch = (event) => {
    event.preventDefault();
    const params = new URLSearchParams();
    if (query.trim()) params.set("search", query.trim());
    router.push(`/all-doctors${params.toString() ? `?${params.toString()}` : ""}`);
  };

  return (
    <section className="hero-gradient relative overflow-hidden px-5 pb-16 pt-[108px] md:px-8 md:pb-24 md:pt-[128px]">
      <div className="relative z-10 mx-auto grid w-full max-w-[1200px] items-center gap-10 lg:grid-cols-[1.15fr_0.85fr] lg:gap-12">
        <div>
          <p className="mb-4 inline-flex items-center rounded-full border border-border bg-card px-3 py-1 text-sm font-medium text-primary">
            Patient booking, kept simple
          </p>
          <h1 className="mb-5 max-w-[16ch] text-foreground">
            Find the right doctor. Book a time that works.
          </h1>
          <p className="mb-8 max-w-[52ch] text-base text-muted-foreground md:text-lg">
            Search by specialty or doctor name, compare fees, and reserve a clinic time without the back-and-forth.
          </p>

          <form onSubmit={handleSearch} className="mb-5 flex flex-col gap-3 sm:flex-row">
            <label className="relative flex-1">
              <span className="sr-only">Search doctors or specialties</span>
              <Search className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
              <input
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                placeholder="Search doctors or specialties"
                className="h-12 w-full rounded-lg border border-input bg-card pl-11 pr-4 text-sm text-foreground outline-none transition-[border-color,box-shadow] duration-200 focus:border-primary focus:ring-[3px] focus:ring-primary/20"
              />
            </label>
            <button type="submit" className="btn-primary h-12 px-6">
              Find a doctor
            </button>
          </form>

          <div className="flex flex-wrap gap-2">
            {specialties.map((specialty) => (
              <Link
                key={specialty}
                href={`/all-doctors?category=${encodeURIComponent(specialty)}`}
                className="inline-flex min-h-11 items-center rounded-lg border border-border bg-card px-3 text-sm font-medium text-foreground transition-all duration-200 hover:-translate-y-px hover:border-primary/30 hover:bg-secondary"
              >
                {specialty}
              </Link>
            ))}
          </div>
        </div>

        <div className="hover-lift rounded-2xl border border-border bg-card p-5 md:p-6">
          <div className="mb-4 flex items-start justify-between gap-3">
            <div className="flex items-center gap-3">
              <div className="relative h-14 w-14 overflow-hidden rounded-xl bg-brand-accent">
                <Image
                  src="/homepage/Melona Wills.jpg"
                  alt="Dr. Sarah Johnson"
                  fill
                  className="object-cover object-top"
                />
              </div>
              <div>
                <p className="font-heading text-lg font-semibold tracking-tight">Dr. Sarah Johnson</p>
                <p className="text-sm text-muted-foreground">Cardiologist · 12 years experience</p>
              </div>
            </div>
            <span className="rounded-full bg-success-soft px-2.5 py-1 text-xs font-semibold text-success">
              Available
            </span>
          </div>

          <div className="mb-4 rounded-xl bg-background p-4">
            <p className="text-sm text-muted-foreground">Next available visit</p>
            <p className="mt-1 flex items-center gap-2 font-heading text-lg font-semibold tabular">
              <Clock3 className="h-4 w-4 text-primary" />
              Tomorrow, 10:00 AM
            </p>
            <p className="mt-2 flex items-center gap-2 text-sm text-muted-foreground">
              <MapPin className="h-4 w-4" />
              City Heart Center · In clinic
            </p>
          </div>

          <div className="flex items-center justify-between gap-3 border-t border-border pt-4">
            <div>
              <p className="font-heading text-xl font-semibold tabular">৳ 800</p>
              <p className="text-sm text-muted-foreground">30 min consultation</p>
            </div>
            <Link href="/all-doctors" className="btn-primary px-5">
              Continue to booking
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
};

export default Hero;
