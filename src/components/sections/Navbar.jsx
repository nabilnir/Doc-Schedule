"use client";

import React, { useRef } from "react";
import { ChevronDown, Menu, X, LogOut, LayoutDashboard, CalendarCheck2 } from "lucide-react";
import Link from "next/link";
import { useSession, signOut } from "next-auth/react";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";

const Navbar = () => {
  const [isOpen, setIsOpen] = React.useState(false);
  const { data: session, status } = useSession();
  const isLoggedIn = status === "authenticated";
  const [isFeaturesOpen, setIsFeaturesOpen] = React.useState(false);

  const mobileDrawerRef = useRef(null);
  const mobileFeaturesRef = useRef(null);

  useGSAP(() => {
    if (isOpen) {
      gsap.fromTo(
        mobileDrawerRef.current,
        { y: -12, opacity: 0 },
        { y: 0, opacity: 1, duration: 0.24, ease: "power2.out" }
      );
      gsap.fromTo(
        ".menu-item-stagger",
        { y: 10, opacity: 0 },
        { y: 0, opacity: 1, duration: 0.22, stagger: 0.05, ease: "power2.out", delay: 0.04 }
      );
    }
  }, [isOpen]);

  useGSAP(() => {
    if (isFeaturesOpen) {
      gsap.to(mobileFeaturesRef.current, {
        height: "auto",
        opacity: 1,
        duration: 0.24,
        ease: "power2.out",
      });
    } else {
      gsap.to(mobileFeaturesRef.current, {
        height: 0,
        opacity: 0,
        duration: 0.2,
        ease: "power2.in",
      });
    }
  }, { scope: mobileFeaturesRef, dependencies: [isFeaturesOpen] });

  return (
    <nav className="fixed top-0 left-0 right-0 z-[1000] w-full border-b border-border bg-white/90 backdrop-blur-[10px]">
      <div className="mx-auto flex h-[72px] max-w-[1200px] items-center justify-between px-5 md:px-8">
        <div className="flex items-center gap-8">
          <Link href="/" className="flex items-center gap-2 rounded-lg focus-visible:outline-none">
            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-primary text-white">
              <span className="font-heading text-lg font-bold">D</span>
            </div>
            <span className="font-heading text-lg font-semibold tracking-tight text-foreground">
              DocSchedule
            </span>
          </Link>

          <div className="hidden items-center gap-6 lg:flex">
            <Link href="/all-doctors" className="text-[15px] font-medium text-foreground transition-colors duration-200 hover:text-primary">
              Find doctors
            </Link>
            <div className="group relative">
              <button className="flex min-h-11 items-center gap-1 text-[15px] font-medium text-foreground transition-colors duration-200 hover:text-primary">
                Features
                <ChevronDown className="h-4 w-4 transition-transform duration-200 group-hover:rotate-180" />
              </button>

              <div className="invisible absolute left-0 top-full z-50 mt-2 w-72 rounded-xl border border-border bg-card p-4 opacity-0 shadow-[var(--shadow-soft)] transition-all duration-200 group-hover:visible group-hover:opacity-100">
                <div className="mb-4">
                  <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-muted-foreground">For Doctors</p>
                  <Link href="/#slot-generation" className="block rounded-lg px-3 py-2 text-sm text-foreground hover:bg-secondary">Intelligent Slot Generation</Link>
                  <Link href="/#calendar" className="block rounded-lg px-3 py-2 text-sm text-foreground hover:bg-secondary">Calendar & Video Consultation</Link>
                  <Link href="/#intake-forms" className="block rounded-lg px-3 py-2 text-sm text-foreground hover:bg-secondary">Patient Intake Form</Link>
                </div>
                <div className="mb-4">
                  <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-muted-foreground">For Patients</p>
                  <Link href="/#booking-page" className="block rounded-lg px-3 py-2 text-sm text-foreground hover:bg-secondary">Easy Appointment Booking</Link>
                  <Link href="/#reports" className="block rounded-lg px-3 py-2 text-sm text-foreground hover:bg-secondary">Reports & Email Reminders</Link>
                </div>
                <div>
                  <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-muted-foreground">Platform</p>
                  <Link href="/#payments" className="block rounded-lg px-3 py-2 text-sm text-foreground hover:bg-secondary">Payments & Automation</Link>
                </div>
              </div>
            </div>

            <Link href="/pricing" className="text-[15px] font-medium text-foreground transition-colors duration-200 hover:text-primary">Pricing</Link>
            <Link href="/pricing" className="text-[15px] font-medium text-muted-foreground transition-colors duration-200 hover:text-primary">For doctors</Link>
          </div>
        </div>

        <div className="hidden items-center gap-3 lg:flex">
          {isLoggedIn ? (
            <>
              <Link href="/dashboard" className="flex min-h-11 items-center gap-2 px-3 text-[15px] font-medium text-foreground transition-colors duration-200 hover:text-primary">
                <LayoutDashboard className="h-4 w-4" /> Dashboard
              </Link>
              <button onClick={() => signOut({ callbackUrl: "/" })} className="flex h-11 items-center gap-2 rounded-lg border border-border bg-card px-4 text-[15px] font-semibold text-foreground transition-all duration-200 hover:-translate-y-px hover:bg-secondary">
                <LogOut className="h-4 w-4" /> Logout
              </button>
            </>
          ) : (
            <>
              <Link href="/login" className="flex min-h-11 items-center px-3 text-[15px] font-medium text-foreground transition-colors duration-200 hover:text-primary">Login</Link>
              <Link href="/all-doctors" className="flex h-11 items-center justify-center gap-2 rounded-lg bg-primary px-4 text-[15px] font-semibold text-white transition-all duration-200 hover:-translate-y-px hover:bg-primary-hover hover:shadow-[var(--shadow-soft)]">
                <CalendarCheck2 className="h-4 w-4" /> Book a visit
              </Link>
            </>
          )}
        </div>

        <button
          className="flex h-11 w-11 items-center justify-center rounded-lg text-foreground transition-colors duration-200 hover:bg-secondary lg:hidden"
          onClick={() => setIsOpen(!isOpen)}
          aria-label={isOpen ? "Close menu" : "Open menu"}
        >
          {isOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
        </button>
      </div>

      {isOpen && (
        <div
          ref={mobileDrawerRef}
          className="absolute top-[72px] left-0 right-0 border-b border-border bg-card shadow-[var(--shadow-soft)] lg:hidden"
        >
          <div className="flex max-h-[85vh] flex-col gap-4 overflow-y-auto p-5">
            <Link href="/all-doctors" onClick={() => setIsOpen(false)} className="menu-item-stagger text-base font-semibold text-foreground">
              Find doctors
            </Link>

            <div className="menu-item-stagger">
              <button
                onClick={() => setIsFeaturesOpen(!isFeaturesOpen)}
                className="flex w-full items-center justify-between py-2 text-base font-semibold text-foreground"
              >
                Features
                <ChevronDown className={`h-5 w-5 transition-transform duration-200 ${isFeaturesOpen ? "rotate-180 text-primary" : ""}`} />
              </button>

              <div ref={mobileFeaturesRef} className="h-0 overflow-hidden opacity-0">
                <div className="mb-2 ml-1 mt-3 space-y-4 border-l-2 border-border pl-4">
                  <Link href="/#slot-generation" onClick={() => setIsOpen(false)} className="block text-[15px] text-muted-foreground">Intelligent Slot Generation</Link>
                  <Link href="/#booking-page" onClick={() => setIsOpen(false)} className="block text-[15px] text-muted-foreground">Easy Appointment Booking</Link>
                  <Link href="/#payments" onClick={() => setIsOpen(false)} className="block text-[15px] text-muted-foreground">Payments & Automation</Link>
                </div>
              </div>
            </div>

            <Link href="/pricing" onClick={() => setIsOpen(false)} className="menu-item-stagger text-base font-semibold text-foreground">
              Pricing
            </Link>
            <Link href="/pricing" onClick={() => setIsOpen(false)} className="menu-item-stagger text-base font-semibold text-muted-foreground">
              For doctors
            </Link>

            <div className="menu-item-stagger my-1 h-px w-full bg-border" />

            <div className="menu-item-stagger flex flex-col gap-3 pb-2">
              {isLoggedIn ? (
                <>
                  <Link href="/dashboard" onClick={() => setIsOpen(false)} className="flex items-center gap-2 text-base font-semibold text-foreground">
                    <LayoutDashboard className="h-5 w-5" /> Dashboard
                  </Link>
                  <button
                    onClick={() => { setIsOpen(false); signOut({ callbackUrl: "/" }); }}
                    className="flex h-12 items-center justify-center gap-2 rounded-lg bg-secondary text-foreground"
                  >
                    <LogOut className="h-5 w-5" /> Logout
                  </button>
                </>
              ) : (
                <>
                  <Link href="/login" onClick={() => setIsOpen(false)} className="py-2 text-base font-semibold text-foreground">
                    Login
                  </Link>
                  <Link
                    href="/all-doctors"
                    onClick={() => setIsOpen(false)}
                    className="flex h-12 items-center justify-center rounded-lg bg-primary text-center font-semibold text-white"
                  >
                    Book a visit
                  </Link>
                </>
              )}
            </div>
          </div>
        </div>
      )}
    </nav>
  );
};

export default Navbar;
