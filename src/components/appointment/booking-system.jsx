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

  return (
    <div className="space-y-6 animate-in fade-in slide-in-from-top-4 duration-500">
      <div className="h-[1px] bg-slate-100 w-full mb-6" />

      {statusMessage && (
        <div className="rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm font-medium text-slate-700">
          {statusMessage}
        </div>
      )}

      <div className="space-y-3">
        <label className="text-sm font-bold text-slate-700">
          Select Appointment Date
        </label>
        <div className="flex flex-wrap gap-2 items-center">
          {quickDates.map((date) => (
            <button
              key={date.toString()}
              onClick={() => setSelectedDate(date)}
              className={cn(
                "px-5 py-2.5 rounded-full text-xs font-semibold border transition-all",
                format(selectedDate, "PP") === format(date, "PP")
                  ? "bg-[#7BA1C7] text-white border-[#7BA1C7] shadow-lg shadow-blue-100"
                  : "bg-white text-slate-600 hover:border-[#7BA1C7]/30",
              )}
            >
              {format(date, "PP") === format(new Date(), "PP")
                ? "Today"
                : format(date, "EEE, d MMM")}
            </button>
          ))}
        </div>
      </div>

      <div className="bg-slate-50/50 p-6 rounded-3xl border border-slate-100 shadow-inner">
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-6 gap-3">
          {dummySlots.map((slot) => {
            const isBooked = bookedSlots.includes(slot);
            return (
              <button
                key={slot}
                disabled={isBooked}
                onClick={() => setSelectedSlot(slot)}
                className={cn(
                  "py-3 text-xs font-bold rounded-2xl border transition-all relative overflow-hidden",
                  isBooked
                    ? "bg-gray-200 text-gray-400 cursor-not-allowed border-gray-200"
                    : selectedSlot === slot
                      ? "bg-white text-[#7BA1C7] border-[#7BA1C7] ring-2 ring-slate-100"
                      : "bg-white text-slate-500 hover:border-[#7BA1C7]/30",
                )}
              >
                {slot}
                {isBooked && (
                  <span className="absolute inset-0 flex items-center justify-center bg-gray-100/50 text-[8px] font-black uppercase text-gray-400">
                    Booked
                  </span>
                )}
              </button>
            );
          })}
        </div>
      </div>

      <div className="flex flex-col sm:flex-row items-center justify-between gap-4 pt-6 border-t border-dashed">
        <div className="text-sm font-bold text-slate-700">
          {selectedSlot
            ? `${format(selectedDate, "do MMMM")} at ${selectedSlot}`
            : "Please select a time"}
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
          className="w-full sm:w-auto bg-black hover:bg-slate-800 text-white px-10 py-7 rounded-2xl font-bold text-lg shadow-xl shadow-slate-200"
        >
          {session ? "Confirm & Proceed" : "Sign in to book"}
        </Button>
      </div>

      <Dialog open={isModalOpen} onOpenChange={setIsModalOpen}>
        <DialogContent className="sm:max-w-[425px] rounded-[32px] bg-white p-8">
          <DialogHeader>
            <DialogTitle className="text-2xl font-bold">Patient Details</DialogTitle>
          </DialogHeader>
          <div className="grid gap-4 py-4">
            <div className="space-y-2">
              <Label>Patient Name</Label>
              <Input
                name="name"
                value={patientName}
                placeholder="Full Name"
                onChange={handleInputChange}
                className="rounded-xl h-12"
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
                className="rounded-xl h-12"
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
                  className="rounded-xl h-12"
                />
              </div>
              <div className="space-y-2">
                <Label>Blood Group</Label>
                <Input
                  name="bloodGroup"
                  value={patientInfo.bloodGroup}
                  placeholder="A+"
                  onChange={handleInputChange}
                  className="rounded-xl h-12"
                />
              </div>
            </div>
          </div>
          <DialogFooter>
            <Button onClick={handleFinalSubmit} disabled={isPending} className="w-full bg-black hover:bg-slate-800 text-white py-7 rounded-2xl font-bold text-lg shadow-xl shadow-slate-200">
              {isPending ? "Processing..." : doctor?.fee ? "Submit & Pay" : "Submit Appointment"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
