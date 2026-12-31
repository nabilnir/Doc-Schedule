"use client";
import React, { useEffect, useState } from "react";
import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import {
  Users, CalendarCheck2, Clock,
  PlusCircle, ArrowRight, Activity
} from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { PageSkeleton } from "@/components/Skeleton";
import Link from "next/link";

export default function DashboardPage() {
  const { data: session, status } = useSession();
  const router = useRouter();
  const [loading, setLoading] = useState(true);
  const [hasProfile, setHasProfile] = useState(false);

  useEffect(() => {
    if (status === "unauthenticated") {
      router.push("/login");
    }

    if (session?.user?.role === "doctor") {
      checkDoctorProfile();
    } else {
      setLoading(false);
    }
  }, [session, status, router]);

  const checkDoctorProfile = async () => {
    try {
      const res = await fetch("/api/user/check-doctor-profile");
      const data = await res.json();
      setHasProfile(data.hasProfile);
    } catch (err) {
      console.error("Check profile error:", err);
    } finally {
      setLoading(false);
    }
  };

  if (loading) return <PageSkeleton />;
  const role = (session?.user?.role || "patient").toLowerCase();

  if (role === "doctor" && !hasProfile) {
    return <DoctorOnboardingPrompt />;
  }

  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-foreground tracking-tight">
            Welcome back, {session?.user?.name?.split(" ")[0]}!
          </h1>
          <p className="text-muted-foreground mt-1 capitalize">{role} Dashboard Overview</p>
        </div>
        <Button
          className="bg-primary hover:bg-primary-hover text-white rounded-2xl h-12 px-6 font-bold shadow-lg shadow-slate-200 transition-all hover:scale-[1.02]"
          onClick={() => router.push(role === "admin" ? "/dashboard/admin/patients" : role === "doctor" ? "/dashboard/doctor/schedule" : "/all-doctors")}
        >
          <PlusCircle className="w-5 h-5 mr-2 text-white" />
          {role === "admin" ? "View Patients" : role === "doctor" ? "Add Slot" : "Book Appointment"}
        </Button>
      </div>

      {role === "admin" && <AdminView />}
      {role === "doctor" && <DoctorView />}
      {role === "patient" && <PatientView />}
    </div>
  );
}

// --- SUB-COMPONENTS ---

function DoctorOnboardingPrompt() {
  const router = useRouter();
  return (
    <div className="min-h-[70vh] flex items-center justify-center p-4">
      <Card className="max-w-xl w-full border-none shadow-2xl shadow-slate-100 rounded-2xl overflow-hidden bg-white">
        <div className="h-2 bg-[#0F766E] w-full" />
        <CardHeader className="pt-10 px-10 pb-0 text-center">
          <div className="w-20 h-20 bg-blue-50 rounded-3xl flex items-center justify-center mx-auto mb-6">
            <Activity className="w-10 h-10 text-[#0F766E]" />
          </div>
          <CardTitle className="text-3xl font-extrabold text-foreground">Complete Your Profile</CardTitle>
          <p className="text-muted-foreground mt-4 text-lg leading-relaxed">
            Welcome to the medical team! To start consulting and managing appointments, we need a few details about your expertise and schedule.
          </p>
        </CardHeader>
        <CardContent className="p-10 text-center">
          <Button
            onClick={() => router.push("/dashboard/doctor/onboarding")}
            className="w-full h-14 bg-primary hover:bg-primary-hover text-white rounded-2xl text-lg font-bold shadow-xl transition-all hover:scale-[1.02] flex items-center justify-center gap-2"
          >
            Start Onboarding
            <ArrowRight className="w-5 h-5" />
          </Button>
          <p className="mt-6 text-sm text-slate-400 font-medium italic">
            Estimated time: 2 minutes
          </p>
        </CardContent>
      </Card>
    </div>
  );
}

function AdminView() {
  const [stats, setStats] = useState({
    totalPatients: 0,
    totalDoctors: 0,
    totalAppointments: 0,
    totalRevenue: 0,
    pendingAppointments: 0,
    completedAppointments: 0,
    cancelledAppointments: 0
  });
  const [loading, setLoading] = useState(true);
  const [appointments, setAppointments] = useState([]);

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const [statsRes, appointmentsRes] = await Promise.all([
          fetch("/api/admin/stats"),
          fetch("/api/appointments"),
        ]);
        if (statsRes.ok) {
          const data = await statsRes.json();
          setStats(data);
        }
        if (appointmentsRes.ok) {
          const data = await appointmentsRes.json();
          setAppointments(data.appointments || []);
        }
      } catch (error) {
        console.error("Failed to fetch admin stats:", error);
      } finally {
        setLoading(false);
      }
    };
    fetchStats();
  }, []);

  if (loading) {
    return (
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 animate-pulse">
        {[1, 2, 3, 4].map(i => (
          <div key={i} className="h-[120px] bg-white rounded-2xl border border-border shadow-sm" />
        ))}
        <div className="md:col-span-2 lg:col-span-4 h-64 bg-white rounded-2xl border border-border shadow-sm" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* TOP STATS ROW */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <LabTenStatCard title="Revenue" value={`$${stats.totalRevenue.toLocaleString()}`} type="revenue" percentage="86%" />
        <LabTenStatCard title="Completed" value={(stats.completedAppointments || 0).toLocaleString()} type="completed" percentage="64%" />
        <LabTenStatCard title="Pending" value={(stats.pendingAppointments || 0).toLocaleString()} type="pending" percentage="43%" />
        <LabTenStatCard title="Cancelled" value={(stats.cancelledAppointments || 0).toLocaleString()} type="cancelled" percentage="24%" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* ROW 1 LEFT: REVENUE CHART */}
        <div className="lg:col-span-2 bg-white rounded-2xl p-6 shadow-sm border border-border shadow-xl shadow-slate-100/50 relative overflow-hidden flex flex-col">
          <div className="flex justify-between items-center z-10 relative mb-8">
            <h3 className="font-bold text-lg text-foreground">Total Revenue</h3>
            <div className="px-3 py-1 bg-muted text-slate-600 rounded-full text-xs font-semibold flex items-center gap-2 border border-border cursor-pointer hover:bg-slate-100">
              This Year <span className="text-[10px]">▼</span>
            </div>
          </div>

          <div className="flex-1 relative min-h-[220px]">
            {/* Y Axis Mock */}
            <div className="absolute left-0 top-0 bottom-8 w-10 flex flex-col justify-between text-[10px] text-slate-400 font-medium z-10">
              <span>100k</span><span>80k</span><span>60k</span><span>45k</span><span>30k</span><span>15k</span><span>10k</span><span>0</span>
            </div>

            {/* Grid Lines Mock */}
            <div className="absolute left-10 right-0 top-0 bottom-8 flex flex-col justify-between z-0">
              {[1, 2, 3, 4, 5, 6, 7, 8].map(i => <div key={i} className="w-full h-px bg-muted"></div>)}
            </div>

            {/* Chart Graphic Area */}
            <div className="absolute left-10 right-0 top-0 bottom-8 z-10 flex items-end overflow-hidden custom-scrollbar">
              <svg className="w-full h-full preserve-3d" viewBox="0 0 800 200" preserveAspectRatio="none">
                <defs>
                  <linearGradient id="gradientArea" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#3b82f6" stopOpacity="0.3" />
                    <stop offset="100%" stopColor="#3b82f6" stopOpacity="0.0" />
                  </linearGradient>
                </defs>
                <path d="M0,150 Q50,70 100,100 T200,80 T300,160 T400,40 T500,150 T600,60 T700,120 T800,90 L800,200 L0,200 Z" fill="url(#gradientArea)" />
                <path d="M0,150 Q50,70 100,100 T200,80 T300,160 T400,40 T500,150 T600,60 T700,120 T800,90" fill="none" stroke="#3b82f6" strokeWidth="3" />

                {/* Active Point Highlight */}
                <g transform="translate(400, 40)">
                  <line x1="0" y1="0" x2="0" y2="160" stroke="#3b82f6" strokeWidth="8" strokeLinecap="round" />
                  <circle cx="0" cy="0" r="6" fill="white" stroke="#3b82f6" strokeWidth="3" />
                </g>
              </svg>
              {/* Tooltip Mock */}
              <div className="absolute" style={{ left: '50%', top: '15%', transform: 'translate(-50%, -100%)' }}>
                <div className="bg-white px-2 py-0.5 rounded-full text-[10px] font-bold text-blue-600 shadow-md border border-blue-50 relative top-[-4px]">
                  $62k
                </div>
              </div>
            </div>

            {/* X Axis Mock */}
            <div className="absolute left-10 right-0 bottom-0 h-6 flex justify-between items-end text-[10px] text-slate-400 font-semibold px-2 z-10">
              <span>JAN</span><span>FEB</span><span>MAR</span><span>APR</span><span>MAY</span><span>JUN</span><span>JUL</span><span>AUG</span><span>SEP</span><span>OCT</span><span>NOV</span><span>DEC</span>
            </div>
          </div>
        </div>

        {/* ROW 1 RIGHT: ACTIVITY MANAGER */}
        <div className="bg-white rounded-2xl p-6 shadow-sm border border-border shadow-xl shadow-slate-100/50 relative overflow-hidden flex flex-col">
          <div className="flex justify-between items-center mb-6">
            <h3 className="font-bold text-md text-foreground">Activity manager</h3>
            <div className="px-3 py-1 bg-muted text-slate-600 rounded-full text-xs font-semibold flex items-center gap-1 border border-border cursor-pointer">
              Today <span className="text-[10px]">▼</span>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3 mb-4 flex-1">
            <div className="bg-muted border border-border rounded-2xl p-4 flex flex-col justify-between">
              <p className="text-xs font-bold text-foreground">Doctors</p>
              <div className="bg-white rounded-xl shadow-sm p-3 mt-4 flex flex-col items-center justify-center relative overflow-hidden border border-slate-50">
                <p className="text-3xl font-extrabold text-foreground">{stats.totalDoctors}</p>
                <p className="text-[9px] text-slate-400 font-medium">Available doctors</p>

                {/* Tiny avatar stack */}
                <div className="flex -space-x-1 mt-3">
                  {[...Array(5)].map((_, i) => (
                    <div key={i} className="w-5 h-5 rounded-full border border-white bg-slate-200" style={{ backgroundImage: `url(https://i.pravatar.cc/100?img=${i + 10})`, backgroundSize: 'cover' }} />
                  ))}
                </div>
              </div>
            </div>

            <div className="border border-border rounded-2xl p-4 flex flex-col bg-white overflow-hidden shadow-sm">
              <p className="text-xs font-bold text-foreground mb-2">Patient</p>
              <p className="text-3xl font-extrabold text-foreground">{stats.totalPatients}</p>
              <p className="text-[9px] text-[#0F766E] font-semibold bg-blue-50 px-2 py-0.5 rounded-full inline-block w-max mt-1 mb-4">Updated just now</p>

              <div className="space-y-2 mt-auto text-[10px] font-semibold">
                <div className="flex justify-between items-center"><span className="text-muted-foreground">Checked In</span><span className="text-blue-500">520</span></div>
                <div className="flex justify-between items-center"><span className="text-muted-foreground">Pending</span><span className="text-teal-400">215</span></div>
                <div className="flex justify-between items-center"><span className="text-muted-foreground">Canceled</span><span className="text-red-400">45</span></div>
              </div>
            </div>
          </div>

          {/* Gender Donut Chart Area */}
          <div className="bg-muted rounded-2xl border border-border p-4 flex items-center justify-center relative min-h-[140px] overflow-hidden">
            <span className="absolute top-3 left-4 text-xs font-bold">Gender</span>
            {/* Pure CSS Donut Chart logic representation */}
            <div className="relative w-24 h-24 rounded-full border-[12px] border-blue-50 flex items-center justify-center mt-2">
              {/* Left side teal, right side blue, red sliver via borders is complex, let's use a conic gradient or SVG */}
              <div className="absolute inset-[-12px] rounded-full" style={{ background: 'conic-gradient(#3b82f6 0% 54%, #2dd4bf 54% 96%, #f87171 96% 100%)', WebkitMaskImage: 'radial-gradient(transparent 55%, black 56%)' }}></div>
              <div className="w-10 h-10 bg-white rounded-full flex items-center justify-center shadow-inner z-10 text-blue-500">
                <Users className="w-4 h-4" />
              </div>
            </div>

            {/* Labels */}
            <div className="absolute right-4 top-1/2 -translate-y-1/2 flex flex-col gap-3 text-[9px] font-bold">
              <div className="flex items-center gap-1"><div className="w-1.5 h-1.5 rounded-full bg-blue-500"></div><span className="text-muted-foreground">Female: 54.4%</span></div>
              <div className="flex items-center gap-1"><div className="w-1.5 h-1.5 rounded-full bg-teal-400"></div><span className="text-muted-foreground">Male: 41.6%</span></div>
              <div className="flex items-center gap-1"><div className="w-1.5 h-1.5 rounded-full bg-red-400"></div><span className="text-muted-foreground">Other: 4%</span></div>
            </div>
          </div>
        </div>

        {/* ROW 2 LEFT: APPOINTMENTS TABLE */}
        <div className="lg:col-span-2 bg-white rounded-2xl p-6 shadow-sm border border-border shadow-xl shadow-slate-100/50">
          <h3 className="font-bold text-lg text-foreground mb-6">Appointments</h3>
          <div className="w-full overflow-x-auto text-sm">
            <table className="w-full text-left min-w-[700px] border-collapse">
              <thead>
                <tr className="border-b border-border text-slate-400 font-semibold text-xs">
                  <th className="pb-3 px-2 font-medium">Doctor</th>
                  <th className="pb-3 px-2 font-medium">Time & Date</th>
                  <th className="pb-3 px-2 font-medium">Patient</th>
                  <th className="pb-3 px-2 font-medium">Treatment Type</th>
                  <th className="pb-3 px-2 font-medium">Payment</th>
                  <th className="pb-3 px-2 font-medium">Status</th>
                </tr>
              </thead>
              <tbody>
                {appointments.length === 0 ? (
                  <tr>
                    <td className="py-6 px-2 text-slate-400" colSpan={6}>No appointments yet.</td>
                  </tr>
                ) : appointments.slice(0, 8).map((app) => (
                  <tr key={app._id} className="border-b border-slate-50 hover:bg-muted/50 transition-colors">
                    <td className="py-4 px-2">
                      <p className="font-bold text-foreground">{app.doctorName}</p>
                    </td>
                    <td className="py-4 px-2">
                      <p className="font-bold text-foreground">{app.timeSlot}</p>
                      <p className="text-[10px] text-slate-400">{app.appointmentDate ? new Date(app.appointmentDate).toLocaleDateString() : ""}</p>
                    </td>
                    <td className="py-4 px-2">
                      <p className="font-bold text-foreground text-xs">{app.patientName}</p>
                      <p className="text-[10px] text-slate-400">Age {app.patientAge || "n/a"}</p>
                    </td>
                    <td className="py-4 px-2 font-medium text-slate-600 text-xs">Consultation</td>
                    <td className="py-4 px-2">
                      <span className={`text-xs font-semibold ${app.paymentStatus === "paid" ? "text-emerald-500" : "text-amber-500"}`}>{app.paymentStatus || "unpaid"}</span>
                    </td>
                    <td className="py-4 px-2">
                      <span className={cn("px-2.5 py-1 rounded-full text-[10px] font-bold",
                        app.status === "confirmed" ? "bg-blue-50 text-blue-600" :
                          app.status === "completed" ? "bg-emerald-50 text-emerald-600" : "bg-red-50 text-red-600"
                      )}>{app.status}</span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* ROW 2 RIGHT: PATIENT REVIEWS */}
        <div className="bg-white rounded-2xl p-6 shadow-sm border border-border shadow-xl shadow-slate-100/50 flex flex-col">
          <div className="flex justify-between items-center mb-6">
            <h3 className="font-bold text-md text-foreground">Patient Reviews</h3>
            <div className="text-xs font-bold text-blue-500 cursor-pointer hover:underline">View All</div>
          </div>

          <div className="space-y-6 flex-1 overflow-y-auto pr-2 custom-scrollbar">
            {mockReviews.map((rev, i) => (
              <div key={i} className="bg-muted/50 p-4 rounded-2xl border border-border">
                <div className="flex justify-between items-start mb-3">
                  <div className="flex items-center gap-2">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={rev.img} className="w-8 h-8 rounded-full object-cover" alt="" />
                    <div>
                      <p className="text-xs font-bold text-foreground">{rev.name}</p>
                      <p className="text-[9px] text-slate-400">{rev.date}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-1 font-bold text-sm">
                    {rev.rating} <span className="text-amber-400 text-lg leading-none mt-[-2px]">★</span>
                  </div>
                </div>
                <p className="text-xs text-slate-600 font-medium leading-relaxed italic">
                  &quot;{rev.text}&quot;
                </p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

function DoctorView() {
  const [appointments, setAppointments] = useState([]);
  const [loadingAppointments, setLoadingAppointments] = useState(true);

  useEffect(() => {
    fetch("/api/appointments")
      .then((res) => res.json())
      .then((data) => setAppointments(data.appointments || []))
      .catch(() => setAppointments([]))
      .finally(() => setLoadingAppointments(false));
  }, []);

  const today = new Date().toDateString();
  const todays = appointments.filter((item) => item.appointmentDate && new Date(item.appointmentDate).toDateString() === today && item.status !== "cancelled");
  const pendingCount = appointments.filter((item) => item.status === "pending").length;
  const collected = appointments.filter((item) => item.paymentStatus === "paid").reduce((sum, item) => sum + (item.fee || 0), 0);

  if (loadingAppointments) return <PageSkeleton />;

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
        <StatCard title="Today's visits" value={String(todays.length)} icon={CalendarCheck2} color="blue" />
        <StatCard title="Pending requests" value={String(pendingCount)} icon={Clock} color="amber" />
        <StatCard title="Collected payments" value={`৳ ${collected}`} icon={Activity} color="emerald" />
      </div>
      <div className="rounded-2xl border border-border bg-card p-6">
        <div className="mb-4 flex items-center justify-between gap-3">
          <h3 className="font-heading text-xl font-semibold">Today&apos;s timeline</h3>
          <Link href="/dashboard/doctor/schedule" className="text-sm font-semibold text-primary hover:underline">
            Edit availability
          </Link>
        </div>
        {todays.length === 0 ? (
          <p className="text-muted-foreground">No visits scheduled for today.</p>
        ) : (
          <div className="space-y-3">
            {todays.map((item) => (
              <div key={item._id} className="flex flex-col justify-between gap-2 border-b border-border py-3 last:border-0 sm:flex-row sm:items-center">
                <div>
                  <p className="font-semibold tabular">{item.timeSlot}</p>
                  <p className="text-sm text-muted-foreground">{item.patientName}</p>
                </div>
                <span className="w-fit rounded-full bg-secondary px-2.5 py-1 text-xs font-semibold capitalize text-primary">
                  {item.status} · {item.paymentStatus || "unpaid"}
                </span>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

function PatientView() {
  const [appointments, setAppointments] = useState([]);
  const [tab, setTab] = useState("upcoming");
  const [loadingAppointments, setLoadingAppointments] = useState(true);

  useEffect(() => {
    fetch("/api/appointments")
      .then((res) => res.json())
      .then((data) => setAppointments(data.appointments || []))
      .catch(() => setAppointments([]))
      .finally(() => setLoadingAppointments(false));
  }, []);

  const upcoming = appointments.filter((item) => item.status !== "cancelled" && item.status !== "completed");
  const past = appointments.filter((item) => item.status === "cancelled" || item.status === "completed");
  const nextAppointment = upcoming[0] || null;
  const visible = tab === "upcoming" ? upcoming : past;

  if (loadingAppointments) return <PageSkeleton rows={2} />;

  if (!nextAppointment && appointments.length === 0) {
    return (
      <div className="rounded-2xl border border-border bg-card p-10 text-center">
        <h2 className="mb-2 font-heading text-2xl font-semibold">No visits booked yet</h2>
        <p className="mb-6 text-muted-foreground">Find a doctor and reserve a time that works for you.</p>
        <Link href="/all-doctors">
          <Button>Find a doctor</Button>
        </Link>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <Card className="rounded-2xl border-border bg-card">
        <CardContent className="p-6">
          <div className="mb-4 flex items-center justify-between gap-3">
            <p className="text-xs font-semibold uppercase tracking-wide text-primary">Next appointment</p>
            {nextAppointment && (
              <span className="rounded-full bg-success-soft px-2.5 py-1 text-xs font-semibold capitalize text-success">
                {nextAppointment.status}
              </span>
            )}
          </div>
          <h3 className="mb-2 font-heading text-2xl font-semibold">
            {nextAppointment?.doctorName || "No upcoming visit"}
          </h3>
          <p className="mb-1 text-sm text-muted-foreground tabular">
            {nextAppointment
              ? `${nextAppointment.appointmentDate ? new Date(nextAppointment.appointmentDate).toLocaleDateString() : "Date TBD"} · ${nextAppointment.timeSlot}`
              : "Book a doctor to get started"}
          </p>
          <p className="mb-6 text-sm text-muted-foreground">
            Payment: {nextAppointment?.paymentStatus || "unpaid"} · In clinic
          </p>
          <div className="flex flex-col gap-3 sm:flex-row">
            <Link href="/dashboard/appointment" className="flex-1">
              <Button className="w-full">View bookings</Button>
            </Link>
            <Link href="/all-doctors" className="flex-1">
              <Button variant="outline" className="w-full">Find a doctor</Button>
            </Link>
          </div>
        </CardContent>
      </Card>

      <div className="flex gap-2">
        {["upcoming", "past"].map((item) => (
          <button
            key={item}
            type="button"
            onClick={() => setTab(item)}
            className={`min-h-11 rounded-lg px-4 text-sm font-semibold capitalize transition-all duration-200 ${
              tab === item ? "bg-primary text-white" : "border border-border bg-card text-foreground hover:bg-secondary"
            }`}
          >
            {item}
          </button>
        ))}
      </div>

      <div className="space-y-3">
        {visible.length === 0 ? (
          <p className="text-sm text-muted-foreground">No {tab} appointments.</p>
        ) : visible.map((item) => (
          <div key={item._id} className="hover-lift rounded-2xl border border-border bg-card p-4">
            <p className="font-semibold">{item.doctorName}</p>
            <p className="text-sm text-muted-foreground tabular">
              {item.appointmentDate ? new Date(item.appointmentDate).toLocaleDateString() : "Date TBD"} · {item.timeSlot}
            </p>
            <p className="text-sm capitalize text-muted-foreground">{item.status} · {item.paymentStatus || "unpaid"}</p>
          </div>
        ))}
      </div>
    </div>
  );
}

function LabTenStatCard({ title, value, type, percentage }) {
  const styles = {
    revenue: {
      bg: "bg-white", text: "text-foreground",
      badgeBg: "bg-blue-500 text-white", iconBg: "bg-pink-50 text-pink-500",
      bars: "bg-pink-500", mutedBars: "bg-pink-100"
    },
    completed: {
      bg: "bg-white", text: "text-foreground",
      badgeBg: "bg-blue-500 text-white", iconBg: "bg-blue-50 text-blue-500",
      bars: "bg-blue-500", mutedBars: "bg-blue-100"
    },
    pending: {
      bg: "bg-white", text: "text-foreground",
      badgeBg: "bg-blue-500 text-white", iconBg: "bg-teal-50 text-teal-500",
      bars: "bg-teal-400", mutedBars: "bg-teal-50"
    },
    cancelled: {
      bg: "bg-white", text: "text-foreground",
      badgeBg: "bg-blue-500 text-white", iconBg: "bg-red-50 text-red-500",
      bars: "bg-red-500", mutedBars: "bg-red-100"
    },
  };

  const style = styles[type] || styles.completed;

  // Mock bar height pattern
  const barPattern = type === 'revenue' ? [5, 6, 8, 7, 9, 10, 8, 7, 6, 7, 9, 10, 12, 11, 9, 8, 7, 5] :
    type === 'completed' ? [4, 5, 7, 6, 8, 9, 7, 6, 5, 8, 10, 11, 9, 7, 6, 5, 4] :
      type === 'pending' ? [3, 4, 6, 5, 7, 8, 6, 5, 4, 7, 9, 8, 6, 5, 4, 3] :
        [2, 3, 5, 4, 6, 7, 5, 4, 3, 6, 8, 7, 5, 4, 3, 2];

  return (
    <Card className={`border border-border shadow-xl shadow-slate-100/50 rounded-2xl ${style.bg} relative overflow-hidden transition-all duration-300 hover:-translate-y-1 hover:shadow-2xl`}>
      <CardContent className="p-6">
        <div className="flex flex-col items-center justify-center mb-6 relative">
          <div className={`px-4 py-2 ${style.iconBg} rounded-full text-xs font-bold flex items-center gap-2 shadow-sm border border-white`}>
            <div className="w-2 h-2 rounded-full bg-current opacity-50"></div>
            {title}
          </div>

          {/* Subtle colored shadow directly under title badge to match LabTen glow */}
          <div className={`absolute top-8 w-24 h-4 ${style.iconBg} blur-xl opacity-60 rounded-full`}></div>
        </div>

        <div className="flex items-center justify-between mb-4">
          <div className="flex items-end gap-1">
            <p className={`text-2xl lg:text-3xl font-extrabold ${style.text}`}>{value}</p>
            <span className="text-xs font-bold text-slate-400 mb-1 ml-1">Total</span>
          </div>
          <div className={`text-[10px] font-bold px-2 py-1 rounded-lg ${style.badgeBg} shadow-sm`}>{percentage}</div>
        </div>

        {/* Mini Bar Chart Mock */}
        <div className="flex items-end justify-between h-8 gap-[1px] md:gap-1 mt-auto">
          {barPattern.map((h, i) => (
            <div key={i} className={`w-1.5 md:w-2 rounded-full ${i < barPattern.length * (parseInt(percentage) / 100) ? style.bars : style.mutedBars}`} style={{ height: `${h * 8}%` }}></div>
          ))}
        </div>
      </CardContent>
    </Card>
  );
}

const mockReviews = [
  { name: "Emily R.", date: "Jul 2, 2025", rating: "4.9", img: "https://i.pravatar.cc/100?img=1", text: "Amazing experience! The doctor was friendly and explained everything clearly. No waiting time." },
  { name: "James T", date: "Jul 2, 2025", rating: "5.0", img: "https://i.pravatar.cc/100?img=14", text: "Overall good, but the appointment started 10 minutes late. Staff were very helpful though." }
];

function StatCard({ title, value, icon: Icon, color, trend }) {
  const colors = {
    blue: "bg-muted text-[#0F766E] shadow-slate-50",
    emerald: "bg-emerald-50 text-emerald-600 shadow-emerald-100",
    amber: "bg-amber-50 text-amber-600 shadow-amber-100",
    violet: "bg-violet-50 text-violet-600 shadow-violet-100",
  };
  return (
    <Card className="border-none shadow-lg shadow-slate-50 rounded-2xl bg-white hover:shadow-xl transition-shadow duration-300">
      <CardContent className="p-6">
        <div className="flex items-center justify-between mb-4">
          <div className={cn("p-3 rounded-2xl", colors[color])}>
            <Icon className="w-6 h-6" />
          </div>
          {trend && <span className="text-xs font-bold text-emerald-600 bg-emerald-50 px-2 py-1 rounded-lg">{trend}</span>}
        </div>
        <p className="text-muted-foreground text-sm font-medium">{title}</p>
        <p className="text-2xl font-bold text-foreground mt-1">{value}</p>
      </CardContent>
    </Card>
  );
}

function cn(...inputs) {
  return inputs.filter(Boolean).join(' ');
}