"use client";

import { useEffect, useState } from "react";
import { format } from "date-fns";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { PageSkeleton } from "@/components/Skeleton";

export default function DoctorAppointments() {
  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const loadAppointments = async () => {
    try {
      const res = await fetch("/api/appointments");
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Unable to load appointments.");
        return;
      }
      setAppointments(data.appointments || []);
    } catch {
      setError("Unable to load appointments.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadAppointments();
  }, []);

  const updateStatus = async (id, status) => {
    const res = await fetch(`/api/appointments/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status }),
    });
    if (res.ok) loadAppointments();
  };

  if (loading) {
    return <PageSkeleton />;
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-foreground">My Appointments</h1>
        <p className="text-muted-foreground mt-1">Review patient bookings and update their status.</p>
      </div>

      {error && <p className="text-red-500">{error}</p>}

      {appointments.length === 0 ? (
        <Card className="rounded-2xl border-border">
          <CardContent className="p-10 text-center text-muted-foreground">
            No appointments booked yet.
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-4">
          {appointments.map((appointment) => (
            <Card key={appointment._id} className="rounded-2xl border-border">
              <CardContent className="p-6 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
                <div>
                  <h2 className="text-xl font-bold text-foreground">{appointment.patientName}</h2>
                  <p className="text-sm text-muted-foreground">
                    {appointment.appointmentDate ? format(new Date(appointment.appointmentDate), "PPP") : "Date TBD"} at {appointment.timeSlot}
                  </p>
                  <p className="text-sm text-muted-foreground mt-1">
                    {appointment.patientEmail} · Age {appointment.patientAge || "n/a"} · {appointment.status} · {appointment.paymentStatus || "unpaid"}
                  </p>
                </div>
                <div className="flex flex-wrap gap-2">
                  <Button variant="outline" className="rounded-xl" onClick={() => updateStatus(appointment._id, "confirmed")}>Confirm</Button>
                  <Button variant="outline" className="rounded-xl" onClick={() => updateStatus(appointment._id, "completed")}>Complete</Button>
                  <Button variant="outline" className="rounded-xl" onClick={() => updateStatus(appointment._id, "cancelled")}>Cancel</Button>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
