import Hero from "@/components/sections/Hero";
import DashboardShowcase from "@/components/sections/DashboardShowcase";
import SmartSlotBento from "@/components/sections/SmartSlotBento";
import PublicBookingSection from "@/components/sections/PublicBookingSection";
import CalendarSection from "@/components/sections/CalendarSection";
import GoogleSyncSection from "@/components/sections/GoogleSyncSection";
import PaymentGatewaySection from "@/components/sections/PaymentGatewaySection";
import IntakeFormsSection from "@/components/sections/IntakeFormsSection";
import ReportsSection from "@/components/sections/ReportsSection";
import EmailRemindersSection from "@/components/sections/EmailRemindersSection";
import ReviewSlider from "@/components/sections/ReviewSlider";
import ClinicMarquee from "@/components/sections/ClinicMarquee";
import Reveal from "@/components/Reveal";

export default function Home() {
  return (
    <main className="min-h-screen bg-background">
      <Hero />
      <Reveal>
        <PublicBookingSection />
      </Reveal>
      <Reveal>
        <DashboardShowcase />
      </Reveal>
      <Reveal>
        <SmartSlotBento />
      </Reveal>
      <Reveal>
        <CalendarSection />
      </Reveal>
      <Reveal>
        <GoogleSyncSection />
      </Reveal>
      <Reveal>
        <PaymentGatewaySection />
      </Reveal>
      <Reveal>
        <IntakeFormsSection />
      </Reveal>
      <Reveal>
        <ReportsSection />
      </Reveal>
      <Reveal>
        <EmailRemindersSection />
      </Reveal>
      <Reveal>
        <ReviewSlider />
      </Reveal>
      <Reveal>
        <ClinicMarquee />
      </Reveal>
    </main>
  );
}
