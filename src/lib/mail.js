import nodemailer from "nodemailer";

export function isEmailConfigured() {
  return Boolean(process.env.EMAIL_USER && process.env.EMAIL_PASS);
}

function createTransporter() {
  return nodemailer.createTransport({
    host: "smtp.gmail.com",
    port: 465,
    secure: true,
    auth: {
      user: process.env.EMAIL_USER,
      pass: process.env.EMAIL_PASS,
    },
  });
}

export const sendEmail = async (to, subject, html) => {
  if (!isEmailConfigured()) {
    console.error("Email is not configured. Set EMAIL_USER and EMAIL_PASS.");
    return { sent: false, reason: "Email is not configured." };
  }

  try {
    const transporter = createTransporter();
    await transporter.sendMail({
      from: `"DocSchedule" <${process.env.EMAIL_USER}>`,
      to,
      subject,
      html,
    });
    return { sent: true };
  } catch (error) {
    console.error("Email error:", error.message);
    return { sent: false, reason: "Failed to send email." };
  }
};
