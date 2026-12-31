"use client";

import { useEffect, useState } from "react";
import { Card, CardContent } from "@/components/ui/card";

export default function PatientsDashboard() {
  const [users, setUsers] = useState([]);
  const [error, setError] = useState("");

  useEffect(() => {
    const load = async () => {
      const res = await fetch("/api/admin/users?role=patient");
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Unable to load patients.");
        return;
      }
      setUsers(data.users || []);
    };
    load();
  }, []);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-foreground">Patients</h1>
        <p className="text-muted-foreground mt-1">Patient accounts registered on DocSchedule.</p>
      </div>
      {error && <p className="text-red-500">{error}</p>}
      <div className="space-y-3">
        {users.map((user) => (
          <Card key={user._id} className="rounded-2xl border-border">
            <CardContent className="p-5">
              <p className="font-bold text-foreground">{user.fullName}</p>
              <p className="text-sm text-muted-foreground">{user.email} · {user.isVerified ? "Verified" : "Unverified"}</p>
            </CardContent>
          </Card>
        ))}
        {users.length === 0 && !error && <p className="text-muted-foreground">No patients yet.</p>}
      </div>
    </div>
  );
}
