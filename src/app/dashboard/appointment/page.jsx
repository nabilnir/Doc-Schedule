"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { format } from "date-fns";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";

export default function Page() {
  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const loadAppointments = async () => {
    try {
      const res = await fetch("/api/appointments");
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Unable to load bookings.");
        return;
      }
      setAppointments(data.appointments || []);
    } catch {
      setError("Unable to load bookings.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadAppointments();
  }, []);

  const cancelAppointment = async (id) => {
    const res = await fetch(`/api/appointments/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status: "cancelled" }),
    });
    if (res.ok) {
      loadAppointments();
    }
  };

  const payAppointment = async (id) => {
    const res = await fetch("/api/stripe/checkout", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ appointmentId: id }),
    });
    const data = await res.json();
    if (res.ok && data.url) {
      window.location.href = data.url;
      return;
    }
    alert(data.error || "Payment could not be started.");
  };

  if (loading) {
    return <div className="py-20 text-center text-slate-500">Loading bookings...</div>;
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-slate-900">My Bookings</h1>
          <p className="text-slate-500 mt-1">Track upcoming visits, payments, and cancellations.</p>
        </div>
        <Link href="/all-doctors">
          <Button className="rounded-2xl">Find a doctor</Button>
        </Link>
      </div>

      {error && <p className="text-red-500">{error}</p>}

      {appointments.length === 0 ? (
        <Card className="rounded-[32px] border-slate-100">
          <CardContent className="p-10 text-center text-slate-500">
            You have no appointments yet.
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-4">
          {appointments.map((appointment) => (
            <Card key={appointment._id} className="rounded-[28px] border-slate-100">
              <CardContent className="p-6 flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div>
                  <h2 className="text-xl font-bold text-slate-900">{appointment.doctorName}</h2>
                  <p className="text-sm text-slate-500">
                    {appointment.appointmentDate ? format(new Date(appointment.appointmentDate), "PPP") : "Date TBD"} at {appointment.timeSlot}
                  </p>
                  <p className="text-sm text-slate-500 mt-1">
                    Status: {appointment.status} · Payment: {appointment.paymentStatus || "unpaid"}
                  </p>
                </div>
                <div className="flex gap-2">
                  {appointment.paymentStatus === "unpaid" && appointment.status !== "cancelled" && (
                    <Button variant="outline" className="rounded-xl" onClick={() => payAppointment(appointment._id)}>
                      Pay fee
                    </Button>
                  )}
                  {appointment.status !== "cancelled" && appointment.status !== "completed" && (
                    <Button variant="outline" className="rounded-xl" onClick={() => cancelAppointment(appointment._id)}>
                      Cancel
                    </Button>
                  )}
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
