"use client";

import { useEffect, useState } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { PageSkeleton } from "@/components/Skeleton";

export default function AnalyticsDashboard() {
  const [stats, setStats] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    const load = async () => {
      const res = await fetch("/api/admin/stats");
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Unable to load analytics.");
        return;
      }
      setStats(data);
    };
    load();
  }, []);

  if (error) return <p className="text-red-500">{error}</p>;
  if (!stats) return <PageSkeleton />;

  const cards = [
    { label: "Patients", value: stats.totalPatients },
    { label: "Doctors", value: stats.totalDoctors },
    { label: "Appointments", value: stats.totalAppointments },
    { label: "Estimated revenue", value: `৳ ${stats.totalRevenue}` },
    { label: "Pending", value: stats.pendingAppointments },
    { label: "Completed", value: stats.completedAppointments },
    { label: "Cancelled", value: stats.cancelledAppointments },
    { label: "Paid bookings", value: stats.paidAppointments },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-foreground">Platform Analytics</h1>
        <p className="text-muted-foreground mt-1">Live counts from patients, doctors, and appointments.</p>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {cards.map((card) => (
          <Card key={card.label} className="rounded-2xl border-border">
            <CardContent className="p-6">
              <p className="text-sm text-muted-foreground">{card.label}</p>
              <p className="text-3xl font-bold text-foreground mt-2">{card.value ?? 0}</p>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}
