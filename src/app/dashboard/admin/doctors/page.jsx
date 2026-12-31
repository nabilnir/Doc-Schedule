"use client";

import { useEffect, useState } from "react";
import { Card, CardContent } from "@/components/ui/card";

export default function DoctorsManagement() {
  const [doctors, setDoctors] = useState([]);
  const [error, setError] = useState("");

  useEffect(() => {
    const load = async () => {
      const res = await fetch("/api/admin/doctors");
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Unable to load doctors.");
        return;
      }
      setDoctors(data.doctors || []);
    };
    load();
  }, []);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-slate-900">Doctors</h1>
        <p className="text-slate-500 mt-1">Registered doctor profiles on the platform.</p>
      </div>
      {error && <p className="text-red-500">{error}</p>}
      <div className="space-y-3">
        {doctors.map((doctor) => (
          <Card key={doctor._id} className="rounded-[24px] border-slate-100">
            <CardContent className="p-5">
              <p className="font-bold text-slate-900">{doctor.name}</p>
              <p className="text-sm text-slate-500">{doctor.specialty} · {doctor.hospital} · Fee ৳ {doctor.fee}</p>
            </CardContent>
          </Card>
        ))}
        {doctors.length === 0 && !error && <p className="text-slate-500">No doctor profiles yet.</p>}
      </div>
    </div>
  );
}
