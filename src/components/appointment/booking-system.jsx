"use client";
import React, { useState, useEffect } from "react";
import { format, addDays, startOfToday } from "date-fns";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { cn } from "@/lib/utils";
import { bookAppointment, getBookedSlots } from "@/app/actions/book-appointment";
import { useSession } from "next-auth/react";

export default function BookingSystem({ doctor }) {
  const router = useRouter();
  const [selectedDate, setSelectedDate] = useState(new Date());
  const [selectedSlot, setSelectedSlot] = useState(null);
  const [isPending, setIsPending] = useState(false);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [bookedSlots, setBookedSlots] = useState([]);
  const [statusMessage, setStatusMessage] = useState("");
  const { data: session } = useSession();

  const [patientInfo, setPatientInfo] = useState({
    name: "",
    age: "",
    bloodGroup: "",
    email: "",
  });

  useEffect(() => {
    const fetchBookedSlots = async () => {
      if (doctor?._id) {
        const slots = await getBookedSlots(doctor._id, selectedDate);
        setBookedSlots(slots);
        setSelectedSlot(null);
      }
    };
    fetchBookedSlots();
  }, [selectedDate, doctor?._id]);

  const patientName = patientInfo.name || session?.user?.name || "";
  const patientEmail = patientInfo.email || session?.user?.email || "";

  const quickDates = Array.from({ length: 4 }, (_, i) =>
    addDays(startOfToday(), i),
  );

  const dummySlots = doctor?.time_slots?.length
    ? doctor.time_slots
    : [
        "09:00 AM",
        "10:00 AM",
        "11:30 AM",
        "02:00 PM",
        "04:00 PM",
        "05:30 PM",
      ];

  const slotHour = (slot) => {
    const match = String(slot).match(/^(\d{1,2}):(\d{2})\s*(AM|PM)$/i);
    if (!match) return 0;
    let hour = Number(match[1]);
    const period = match[3].toUpperCase();
    if (period === "AM") return hour === 12 ? 0 : hour;
    return hour === 12 ? 12 : hour + 12;
  };

  const groupedSlots = {
    Morning: dummySlots.filter((slot) => slotHour(slot) < 12),
    Afternoon: dummySlots.filter((slot) => slotHour(slot) >= 12 && slotHour(slot) < 17),
    Evening: dummySlots.filter((slot) => slotHour(slot) >= 17),
  };

  const handleInputChange = (e) => {
    setPatientInfo({ ...patientInfo, [e.target.name]: e.target.value });
  };

  const startCheckout = async (appointmentId) => {
    const response = await fetch("/api/stripe/checkout", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ appointmentId }),
    });
    const data = await response.json();

    if (response.ok && data.url) {
      window.location.href = data.url;
      return true;
    }

    setStatusMessage(data.error || "Payment could not be started. Your appointment is saved as unpaid.");
    return false;
  };

  const handleFinalSubmit = async () => {
    if (!session) {
      router.push("/login");
      return;
    }

    if (!patientName || !patientInfo.age || !patientEmail)
      return alert("Please fill name, age and email");

    setIsPending(true);
    setStatusMessage("");
    const result = await bookAppointment({
      doctorId: doctor?._id,
      doctorName: doctor?.name,
      date: selectedDate,
      slot: selectedSlot,
      patientDetails: { ...patientInfo, name: patientName, email: patientEmail },
    });

    if (result.success) {
      setIsModalOpen(false);
      setSelectedSlot(null);
      const updatedSlots = await getBookedSlots(doctor._id, selectedDate);
      setBookedSlots(updatedSlots);

      if (result.requiresPayment) {
        const redirected = await startCheckout(result.appointmentId);
        if (!redirected) {
          setIsPending(false);
        }
        return;
      }

      setStatusMessage("Appointment booked successfully.");
    } else {
      alert("Error: " + result.error);
    }
    setIsPending(false);
  };

  const renderSlot = (slot) => {
    const isBooked = bookedSlots.includes(slot);
    const isSelected = selectedSlot === slot;
    return (
      <button
        key={slot}
        type="button"
        disabled={isBooked}
        data-selected={isSelected ? "true" : "false"}
        onClick={() => setSelectedSlot(slot)}
        className={cn(
          "slot-chip relative min-h-11 overflow-hidden rounded-lg border px-3 py-2 text-xs font-semibold tabular",
          isBooked
            ? "cursor-not-allowed border-border bg-muted text-muted-foreground line-through"
            : isSelected
              ? "border-primary bg-primary text-white"
              : "border-border bg-card text-foreground hover:border-primary/40 hover:bg-secondary",
        )}
      >
        {slot}
        {isBooked && <span className="sr-only">Booked</span>}
      </button>
    );
  };

  return (
    <div className="space-y-5">
      {statusMessage && (
        <div className="rounded-xl border border-border bg-secondary px-4 py-3 text-sm font-medium text-foreground">
          {statusMessage}
        </div>
      )}

      <div className="space-y-3">
        <div className="flex items-center justify-between gap-3">
          <label className="text-sm font-semibold text-foreground">
            Choose a date
          </label>
          <span className="text-xs text-muted-foreground">Clinic time (Asia/Dhaka)</span>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          {quickDates.map((date) => {
            const selected = format(selectedDate, "PP") === format(date, "PP");
            return (
              <button
                key={date.toString()}
                type="button"
                onClick={() => setSelectedDate(date)}
                className={cn(
                  "slot-chip min-h-11 rounded-lg border px-4 text-xs font-semibold",
                  selected
                    ? "border-primary bg-primary text-white"
                    : "border-border bg-card text-foreground hover:bg-secondary",
                )}
              >
                {format(date, "PP") === format(new Date(), "PP")
                  ? "Today"
                  : format(date, "EEE, d MMM")}
              </button>
            );
          })}
        </div>
      </div>

      <div className="space-y-4 rounded-xl border border-border bg-background p-4">
        {Object.entries(groupedSlots).map(([label, slots]) =>
          slots.length > 0 ? (
            <div key={label} className="space-y-2">
              <p className="text-sm font-semibold text-foreground">{label}</p>
              <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
                {slots.map(renderSlot)}
              </div>
            </div>
          ) : null
        )}
      </div>

      <div className="flex flex-col items-stretch justify-between gap-4 border-t border-border pt-4 sm:flex-row sm:items-center">
        <div>
          <p className="text-sm font-semibold text-foreground">
            {selectedSlot
              ? `${format(selectedDate, "do MMMM")} at ${selectedSlot}`
              : "Please select a time"}
          </p>
          {doctor?.fee ? (
            <p className="text-sm text-muted-foreground tabular">Fee ৳ {doctor.fee}</p>
          ) : null}
        </div>

        <Button
          disabled={!selectedSlot}
          onClick={() => {
            if (!session) {
              router.push("/login");
              return;
            }
            setIsModalOpen(true);
          }}
          className="w-full sm:w-auto"
        >
          {session ? "Confirm & Proceed" : "Sign in to book"}
        </Button>
      </div>

      <div className="fixed inset-x-0 bottom-0 z-40 border-t border-border bg-card/95 p-3 backdrop-blur md:hidden">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-3">
          <div>
            <p className="text-xs text-muted-foreground">Consultation fee</p>
            <p className="font-heading text-lg font-semibold tabular">৳ {doctor?.fee || "—"}</p>
          </div>
          <Button
            disabled={!selectedSlot}
            onClick={() => {
              if (!session) {
                router.push("/login");
                return;
              }
              setIsModalOpen(true);
            }}
          >
            {session ? "Book now" : "Sign in to book"}
          </Button>
        </div>
      </div>

      <Dialog open={isModalOpen} onOpenChange={setIsModalOpen}>
        <DialogContent className="rounded-2xl bg-card p-6 sm:max-w-[425px]">
          <DialogHeader>
            <DialogTitle className="font-heading text-2xl font-semibold">Patient Details</DialogTitle>
          </DialogHeader>
          <div className="grid gap-4 py-4">
            <div className="space-y-2">
              <Label>Patient Name</Label>
              <Input
                name="name"
                value={patientName}
                placeholder="Full Name"
                onChange={handleInputChange}
              />
            </div>
            <div className="space-y-2">
              <Label>Email Address</Label>
              <Input
                name="email"
                type="email"
                value={patientEmail}
                placeholder="email@example.com"
                onChange={handleInputChange}
                required
              />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>Age</Label>
                <Input
                  name="age"
                  type="number"
                  value={patientInfo.age}
                  placeholder="Age"
                  onChange={handleInputChange}
                />
              </div>
              <div className="space-y-2">
                <Label>Blood Group</Label>
                <Input
                  name="bloodGroup"
                  value={patientInfo.bloodGroup}
                  placeholder="A+"
                  onChange={handleInputChange}
                />
              </div>
            </div>
          </div>
          <DialogFooter>
            <Button onClick={handleFinalSubmit} disabled={isPending} className="w-full">
              {isPending ? "Processing..." : doctor?.fee ? "Submit & Pay" : "Submit Appointment"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
