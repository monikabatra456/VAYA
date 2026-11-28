'use client';

import { useEffect, useRef, useState, type ReactNode } from 'react';
import dynamic from 'next/dynamic';
import Nav from '@/components/Nav';
import Hero from '@/components/Hero';
import ScrollManager from '@/components/ScrollManager';

function LazySection({
  id,
  placeholderStyle,
  children,
}: {
  id: string;
  placeholderStyle: React.CSSProperties;
  children: ReactNode;
}) {
  const [mounted, setMounted] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (mounted) return;
    const el = ref.current;
    let io: IntersectionObserver | null = null;
    if (el && typeof IntersectionObserver !== 'undefined') {
      io = new IntersectionObserver(
        (entries) => {
          if (entries.some((e) => e.isIntersecting)) {
            setMounted(true);
            io?.disconnect();
          }
        },
        { rootMargin: '900px 0px' }
      );
      io.observe(el);
    }
    const timer = setTimeout(() => setMounted(true), 5500);
    return () => {
      io?.disconnect();
      clearTimeout(timer);
    };
  }, [mounted]);

  if (mounted) return <>{children}</>;
  return <div ref={ref} id={id} style={placeholderStyle} aria-hidden="true" />;
}

const Section2 = dynamic(() => import('@/components/section2/Section2'), {
  ssr: false,
  loading: () => <div id="challenges" style={{ minHeight: '100svh', background: '#F7F2E7' }} aria-hidden="true" />,
});

const WonderWorld = dynamic(() => import('@/components/wonder/WonderWorld'), {
  ssr: false,
  loading: () => <div id="wonder" style={{ height: '100svh', minHeight: '640px', background: '#FAF3E6' }} aria-hidden="true" />,
});

const MeetVaya = dynamic(() => import('@/components/MeetVaya'), {
  ssr: false,
  loading: () => <div id="meet-vaya" style={{ height: '100svh', background: '#F6EDE0' }} aria-hidden="true" />,
});

const OnItsWay = dynamic(() => import('@/components/on-its-way/OnItsWay'), {
  ssr: false,
  loading: () => <div id="on-its-way" style={{ minHeight: '100svh', background: '#FBF1E3' }} aria-hidden="true" />,
});

const Footer = dynamic(() => import('@/components/Footer'), {
  ssr: false,
  loading: () => <div style={{ minHeight: '420px', background: '#FAF3E6' }} aria-hidden="true" />,
});

const WaitlistModal = dynamic(() => import('@/components/WaitlistModal'), {
  ssr: false,
});

export default function Home() {
  const [showWaitlist, setShowWaitlist] = useState(false);

  // Refresh GSAP ScrollTrigger after lazy-loaded sections settle
  useEffect(() => {
    let cancelled = false;
    const t = setTimeout(async () => {
      if (cancelled) return;
      try {
        const { ScrollTrigger } = await import('gsap/ScrollTrigger');
        ScrollTrigger.refresh();
      } catch {}
    }, 600);
    return () => {
      cancelled = true;
      clearTimeout(t);
    };
  }, []);

  return (
    <main className="relative w-full">
      <ScrollManager />
      {/* Unified morphing nav — header on HOME, bottom-left index off-home.
          SideIndex and Header are NOT rendered here (nav handles everything). */}
      <Nav onWaitlist={() => setShowWaitlist(true)} />

      {/* Section 1: Hero */}
      <Hero />

      {/* Section 2: The Travel Struggle */}
      <Section2 />

      {/* Section 3: The Wonder World */}
      <LazySection
        id="wonder"
        placeholderStyle={{ height: '100svh', minHeight: '640px', background: '#FAF3E6' }}
      >
        <WonderWorld onWaitlist={() => setShowWaitlist(true)} />
      </LazySection>

      {/* Section 4: Meet VAYA */}
      <LazySection
        id="meet-vaya"
        placeholderStyle={{ height: '100svh', background: '#F6EDE0' }}
      >
        <MeetVaya onWaitlist={() => setShowWaitlist(true)} />
      </LazySection>

      {/* Section 5: On Its Way */}
      <LazySection
        id="on-its-way"
        placeholderStyle={{ minHeight: '100svh', background: '#FBF1E3' }}
      >
        <OnItsWay />
      </LazySection>

      {/* Footer */}
      <Footer onWaitlist={() => setShowWaitlist(true)} />

      {showWaitlist && <WaitlistModal onClose={() => setShowWaitlist(false)} />}
    </main>
  );
}
