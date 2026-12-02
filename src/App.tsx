import React, { Suspense, lazy, useCallback, useEffect, useState } from 'react';
import SmoothScroll from './components/SmoothScroll';
import Navbar from './components/Navbar';
import MobileBottomNav from './components/MobileBottomNav';
import Hero from './components/Hero';
import TrustMarquee from './components/TrustMarquee';
import Services from './components/Services';
import DeferredSection from './components/DeferredSection';

import { usePathname, useNavigate } from './router/router';
import { BookingRecord, MeetingType, CustomerDetails } from './types/booking';
import { INITIAL_MEETING_TYPES, generateInitialBookings } from './services/googleCalendarService';

// Lazy-loaded Below-the-Fold Landing Page Sections
const WorkShowcase = lazy(() => import('./components/WorkShowcase'));
const WorldClassEdits = lazy(() => import('./components/WorldClassEdits'));
const ContentFlywheel = lazy(() => import('./components/ContentFlywheel'));
const Process = lazy(() => import('./components/Process'));
const AboutTeam = lazy(() => import('./components/AboutTeam'));
const Testimonials = lazy(() => import('./components/Testimonials'));
const FAQ = lazy(() => import('./components/FAQ'));
const Footer = lazy(() => import('./components/Footer'));

// Route-Split Full Page Booking Pages (/meet/*)
const ServicesPage = lazy(() => import('./components/booking/pages/ServicesPage'));
const CalendarPage = lazy(() => import('./components/booking/pages/CalendarPage'));
const TimePage = lazy(() => import('./components/booking/pages/TimePage'));
const DetailsPage = lazy(() => import('./components/booking/pages/DetailsPage'));
const ReviewPage = lazy(() => import('./components/booking/pages/ReviewPage'));
const SuccessPage = lazy(() => import('./components/booking/pages/SuccessPage'));
const ReschedulePage = lazy(() => import('./components/booking/pages/ReschedulePage'));
const CancelPage = lazy(() => import('./components/booking/pages/CancelPage'));

// Route-Split Full Page Admin Pages (/admin/*)
const AdminLoginPage = lazy(() => import('./components/admin/pages/AdminLoginPage'));
const AdminDashboardPage = lazy(() => import('./components/admin/pages/AdminDashboardPage'));
const AdminMeetingsPage = lazy(() => import('./components/admin/pages/AdminMeetingsPage'));
const AdminCalendarPage = lazy(() => import('./components/admin/pages/AdminCalendarPage'));
const AdminTeamPage = lazy(() => import('./components/admin/pages/AdminTeamPage'));
const AdminAvailabilityPage = lazy(() => import('./components/admin/pages/AdminAvailabilityPage'));
const AdminGooglePage = lazy(() => import('./components/admin/pages/AdminGooglePage'));
const AdminSettingsPage = lazy(() => import('./components/admin/pages/AdminSettingsPage'));
const AdminAnalyticsPage = lazy(() => import('./components/admin/pages/AdminAnalyticsPage'));
const AdminProfilePage = lazy(() => import('./components/admin/pages/AdminProfilePage'));
const AdminSecurityPage = lazy(() => import('./components/admin/pages/AdminSecurityPage'));
const AdminLogsPage = lazy(() => import('./components/admin/pages/AdminLogsPage'));

function RouteSkeleton({ dark = false }: { dark?: boolean }) {
  return (
    <div
      className={`min-h-screen flex items-center justify-center p-6 ${
        dark ? 'bg-[#0F0F12] text-white' : 'bg-[#FAFAFA] text-[#111111]'
      }`}
      aria-busy="true"
      aria-label="Loading view"
    >
      <div className="flex flex-col items-center gap-3">
        <div className="w-8 h-8 rounded-full border-2 border-brand border-t-transparent animate-spin" />
        <span className="text-xs font-bold uppercase tracking-widest opacity-50">Loading...</span>
      </div>
    </div>
  );
}

const ROUTE_TITLES: Record<string, string> = {
  '/': 'SWITCH — Creative Strategy & Growth Agency',
  '/meet': 'Book a Discovery Call — SWITCH',
  '/meet/services': 'Select Meeting Type — SWITCH',
  '/meet/calendar': 'Select Date & Timezone — SWITCH',
  '/meet/time': 'Select Time Slot — SWITCH',
  '/meet/details': 'Your Details — SWITCH',
  '/meet/review': 'Review Booking — SWITCH',
  '/meet/success': 'Booking Confirmed — SWITCH',
  '/admin/login': 'Admin Portal Login — SWITCH',
  '/admin': 'Admin Dashboard — SWITCH',
  '/admin/meetings': 'Meetings Management — SWITCH',
  '/admin/calendar': 'Master Calendar — SWITCH',
  '/admin/team': 'Team & Round Robin — SWITCH',
  '/admin/availability': 'Availability Settings — SWITCH',
  '/admin/google': 'Google Integration — SWITCH',
  '/admin/settings': 'Platform Settings — SWITCH',
  '/admin/analytics': 'Analytics — SWITCH',
  '/admin/profile': 'Admin Profile — SWITCH',
  '/admin/security': 'Security Settings — SWITCH',
  '/admin/logs': 'System Audit Logs — SWITCH',
};

export default function App() {
  const pathname = usePathname();
  const navigate = useNavigate();

  const [bookings, setBookings] = useState<BookingRecord[]>(() => generateInitialBookings());
  const [selectedMeetingType, setSelectedMeetingType] = useState<MeetingType | null>(INITIAL_MEETING_TYPES[0]);
  const [selectedDate, setSelectedDate] = useState<string>(
    () => new Date(Date.now() + 86400000).toISOString().split('T')[0]
  );
  const [selectedTimeSlot, setSelectedTimeSlot] = useState<string>('10:30 AM');
  const [selectedTimezone, setSelectedTimezone] = useState<string>('Asia/Kolkata (IST)');

  const [customerDetails, setCustomerDetails] = useState<CustomerDetails>({
    fullName: '',
    email: '',
    phone: '',
    company: '',
    website: '',
    budget: '$10,000 - $25,000 / mo',
    industry: 'Technology & SaaS',
    marketingGoals: ['Viral Short-Form Content'],
    notes: '',
  });

  const [confirmedBooking, setConfirmedBooking] = useState<BookingRecord | null>(null);

  useEffect(() => {
    if (pathname.startsWith('/meet/reschedule')) {
      document.title = 'Reschedule Meeting — SWITCH';
    } else if (pathname.startsWith('/meet/cancel')) {
      document.title = 'Cancel Booking — SWITCH';
    } else {
      document.title = ROUTE_TITLES[pathname] || ROUTE_TITLES['/'];
    }
  }, [pathname]);

  const handleBookingConfirmed = useCallback((newBooking: BookingRecord) => {
    setConfirmedBooking(newBooking);
    setBookings((prev) => {
      const updated = [newBooking, ...prev];
      try {
        localStorage.setItem('switchit_live_bookings', JSON.stringify(updated));
      } catch {
        // Ignore storage quota errors gracefully
      }
      return updated;
    });
  }, []);

  const handleUpdateBookings = useCallback((updated: BookingRecord[]) => {
    setBookings(updated);
    try {
      localStorage.setItem('switchit_live_bookings', JSON.stringify(updated));
    } catch {
      // Ignore storage quota errors gracefully
    }
  }, []);

  const handleOpenScheduler = useCallback(() => navigate('/meet/services'), [navigate]);
  const handleOpenAdmin = useCallback(() => navigate('/admin'), [navigate]);

  // Dedicated Booking Routes (/meet/*)
  if (pathname === '/meet' || pathname === '/meet/services') {
    return (
      <Suspense fallback={<RouteSkeleton />}>
        <ServicesPage selectedType={selectedMeetingType} onSelectType={setSelectedMeetingType} />
      </Suspense>
    );
  }
  if (pathname === '/meet/calendar') {
    return (
      <Suspense fallback={<RouteSkeleton />}>
        <CalendarPage
          selectedDate={selectedDate}
          selectedTimezone={selectedTimezone}
          onSelectDate={setSelectedDate}
          onSelectTimezone={setSelectedTimezone}
        />
      </Suspense>
    );
  }
  if (pathname === '/meet/time') {
    return (
      <Suspense fallback={<RouteSkeleton />}>
        <TimePage
          selectedDate={selectedDate}
          selectedTimeSlot={selectedTimeSlot}
          selectedTimezone={selectedTimezone}
          onSelectTimeSlot={setSelectedTimeSlot}
        />
      </Suspense>
    );
  }
  if (pathname === '/meet/details') {
    return (
      <Suspense fallback={<RouteSkeleton />}>
        <DetailsPage customerDetails={customerDetails} onChangeDetails={setCustomerDetails} />
      </Suspense>
    );
  }
  if (pathname === '/meet/review' && selectedMeetingType) {
    return (
      <Suspense fallback={<RouteSkeleton />}>
        <ReviewPage
          meetingType={selectedMeetingType}
          selectedDate={selectedDate}
          selectedTimeSlot={selectedTimeSlot}
          selectedTimezone={selectedTimezone}
          customerDetails={customerDetails}
          onConfirmBooking={handleBookingConfirmed}
        />
      </Suspense>
    );
  }
  if (pathname === '/meet/success') {
    return (
      <Suspense fallback={<RouteSkeleton />}>
        <SuccessPage confirmedBooking={confirmedBooking} />
      </Suspense>
    );
  }
  if (pathname.startsWith('/meet/reschedule')) {
    return (
      <Suspense fallback={<RouteSkeleton />}>
        <ReschedulePage />
      </Suspense>
    );
  }
  if (pathname.startsWith('/meet/cancel')) {
    return (
      <Suspense fallback={<RouteSkeleton />}>
        <CancelPage />
      </Suspense>
    );
  }

  // Dedicated Admin Routes (/admin/*)
  if (pathname === '/admin/login') {
    return (
      <Suspense fallback={<RouteSkeleton dark />}>
        <AdminLoginPage />
      </Suspense>
    );
  }
  if (pathname === '/admin') {
    return (
      <Suspense fallback={<RouteSkeleton />}>
        <AdminDashboardPage bookings={bookings} />
      </Suspense>
    );
  }
  if (pathname === '/admin/meetings') {
    return (
      <Suspense fallback={<RouteSkeleton />}>
        <AdminMeetingsPage bookings={bookings} onUpdateBookings={handleUpdateBookings} />
      </Suspense>
    );
  }
  if (pathname === '/admin/calendar') {
    return (
      <Suspense fallback={<RouteSkeleton />}>
        <AdminCalendarPage bookings={bookings} />
      </Suspense>
    );
  }
  if (pathname === '/admin/team') {
    return (
      <Suspense fallback={<RouteSkeleton />}>
        <AdminTeamPage />
      </Suspense>
    );
  }
  if (pathname === '/admin/availability') {
    return (
      <Suspense fallback={<RouteSkeleton />}>
        <AdminAvailabilityPage />
      </Suspense>
    );
  }
  if (pathname === '/admin/google') {
    return (
      <Suspense fallback={<RouteSkeleton />}>
        <AdminGooglePage />
      </Suspense>
    );
  }
  if (pathname === '/admin/settings') {
    return (
      <Suspense fallback={<RouteSkeleton />}>
        <AdminSettingsPage />
      </Suspense>
    );
  }
  if (pathname === '/admin/analytics') {
    return (
      <Suspense fallback={<RouteSkeleton />}>
        <AdminAnalyticsPage bookings={bookings} />
      </Suspense>
    );
  }
  if (pathname === '/admin/profile') {
    return (
      <Suspense fallback={<RouteSkeleton />}>
        <AdminProfilePage />
      </Suspense>
    );
  }
  if (pathname === '/admin/security') {
    return (
      <Suspense fallback={<RouteSkeleton />}>
        <AdminSecurityPage />
      </Suspense>
    );
  }
  if (pathname === '/admin/logs') {
    return (
      <Suspense fallback={<RouteSkeleton />}>
        <AdminLogsPage />
      </Suspense>
    );
  }

  // Default Landing Page (/)
  return (
    <SmoothScroll>
      <div className="min-h-screen bg-[#FAFAFA] text-[#111111] font-body selection:bg-brand selection:text-white relative overflow-x-clip flex flex-col">
        {/* Ambient Background Effects (single global noise layer for GPU efficiency) */}
        <div className="fixed top-[-10%] right-[-10%] w-[500px] h-[500px] bg-brand opacity-[0.08] blur-[120px] rounded-full pointer-events-none z-0" aria-hidden="true" />
        <div className="fixed bottom-[-5%] left-[-5%] w-[400px] h-[400px] bg-brand-accent opacity-[0.05] blur-[100px] rounded-full pointer-events-none z-0" aria-hidden="true" />
        <div className="noise-bg z-0" aria-hidden="true" />

        <div className="relative z-10 flex flex-col min-h-screen">
          <Navbar
            onOpenScheduler={handleOpenScheduler}
            onOpenAdmin={handleOpenAdmin}
          />

          <main className="flex-1">
            <div className="relative w-full">
              {/* Continuous Grid Pattern for Hero -> Services */}
              <div className="absolute inset-0 z-0 pointer-events-none overflow-hidden h-full" aria-hidden="true">
                <div className="absolute inset-0 h-full w-full">
                  <div
                    className="absolute inset-0 opacity-60 mix-blend-multiply"
                    style={{
                      backgroundImage: 'url("data:image/svg+xml,%3Csvg width=\'42\' height=\'42\' viewBox=\'0 0 42 42\' xmlns=\'http://www.w3.org/2000/svg\'%3E%3Cpath d=\'M.5 42V.5H42\' fill=\'none\' stroke=\'rgba(0,0,0,0.04)\' stroke-width=\'1\'/%3E%3C/svg%3E")',
                      backgroundRepeat: 'repeat',
                      WebkitMaskImage: 'linear-gradient(to bottom, black 10%, transparent 100%)',
                      maskImage: 'linear-gradient(to bottom, black 10%, transparent 100%)',
                    }}
                  />
                </div>
              </div>

              <Hero />
              <TrustMarquee />
              <Services />
            </div>

            <DeferredSection id="work" minHeight="900px">
              <WorkShowcase />
            </DeferredSection>
            <DeferredSection id="world-class-edits" minHeight="800px">
              <WorldClassEdits />
            </DeferredSection>
            <DeferredSection id="flywheel" minHeight="100vh">
              <ContentFlywheel />
            </DeferredSection>
            <DeferredSection id="process" minHeight="900px">
              <Process onOpenScheduler={handleOpenScheduler} />
            </DeferredSection>
            <DeferredSection id="about" minHeight="650px">
              <AboutTeam />
            </DeferredSection>
            <DeferredSection minHeight="550px">
              <Testimonials />
            </DeferredSection>
            <DeferredSection minHeight="550px">
              <FAQ />
            </DeferredSection>
          </main>

          <DeferredSection id="contact" minHeight="420px">
            <Footer onOpenScheduler={handleOpenScheduler} />
          </DeferredSection>

          <MobileBottomNav onOpenScheduler={handleOpenScheduler} />
        </div>
      </div>
    </SmoothScroll>
  );
}
