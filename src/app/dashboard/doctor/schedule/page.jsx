"use client";

import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent } from "@/components/ui/card";
import { PageSkeleton } from "@/components/Skeleton";

export default function DoctorSchedule() {
  const [slots, setSlots] = useState([]);
  const [newSlot, setNewSlot] = useState("");
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const load = async () => {
      const res = await fetch("/api/user/doctor-schedule");
      const data = await res.json();
      if (res.ok) {
        setSlots(data.time_slots || []);
      } else {
        setMessage(data.error || "Unable to load schedule.");
      }
      setLoading(false);
    };
    load();
  }, []);

  const saveSlots = async (nextSlots) => {
    const res = await fetch("/api/user/doctor-schedule", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ time_slots: nextSlots }),
    });
    const data = await res.json();
    if (res.ok) {
      setSlots(data.time_slots || []);
      setMessage("Schedule updated.");
    } else {
      setMessage(data.error || "Unable to save schedule.");
    }
  };

  if (loading) {
    return <PageSkeleton rows={2} />;
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-foreground">My Schedule</h1>
        <p className="text-muted-foreground mt-1">These time slots appear on your public booking page.</p>
      </div>

      <Card className="rounded-2xl border-border">
        <CardContent className="p-6 space-y-4">
          <div className="flex flex-col sm:flex-row gap-3">
            <Input
              value={newSlot}
              onChange={(e) => setNewSlot(e.target.value)}
              placeholder="e.g. 09:00 AM"
              className="rounded-xl h-12"
            />
            <Button
              className="rounded-xl h-12"
              onClick={() => {
                if (!newSlot.trim()) return;
                const nextSlots = [...slots, newSlot.trim()];
                setNewSlot("");
                saveSlots(nextSlots);
              }}
            >
              Add slot
            </Button>
          </div>

          {message && <p className="text-sm text-slate-600">{message}</p>}

          <div className="flex flex-wrap gap-2">
            {slots.map((slot) => (
              <button
                key={slot}
                onClick={() => saveSlots(slots.filter((item) => item !== slot))}
                className="px-4 py-2 rounded-full bg-slate-100 text-sm font-semibold text-slate-700 hover:bg-red-50 hover:text-red-600"
              >
                {slot} ×
              </button>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
