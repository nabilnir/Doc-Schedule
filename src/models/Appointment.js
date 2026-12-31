import mongoose from "mongoose";

const AppointmentSchema = new mongoose.Schema({
  doctorId: { type: mongoose.Schema.Types.ObjectId, ref: "Doctor" },
  doctorName: String,
  appointmentDate: Date,
  timeSlot: String,
  patientName: String,
  patientAge: Number,
  patientBloodGroup: String,
  patientEmail: String,
  userEmail: String,
  fee: Number,
  status: {
    type: String,
    enum: ["pending", "confirmed", "completed", "cancelled"],
    default: "pending",
  },
  paymentStatus: {
    type: String,
    enum: ["unpaid", "paid", "not_required"],
    default: "unpaid",
  },
  stripeSessionId: String,
  reminderSentAt: Date,
}, { timestamps: true });

export default mongoose.models.Appointment || mongoose.model("Appointment", AppointmentSchema);
