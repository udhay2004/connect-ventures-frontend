import React, { useEffect, useState, useRef } from 'react';
import C5CoCreationModal from './components/C5CoCreationModal';

// When the page opened; the backend's spam guard rejects forms sent too quickly
const PAGE_OPENED_AT = Date.now();
import OfficesSection from './components/OfficesSection';
import { HomeOffer, HomeProof } from './components/HomeSections';

// The globe (three.js) and the resources drawer load after the first paint
const NetworkHero = React.lazy(() => import('./components/NetworkHero'));
const ResourcesDrawer = React.lazy(() => import('./components/ResourcesSection').then((m) => ({ default: m.ResourcesDrawer })));
import { 
  FileText, 
  Percent, 
  CreditCard, 
  Truck, 
  Users, 
  Shield, 
  ArrowRight, 
  Calendar, 
  Check, 
  Briefcase,
  Linkedin,
  Youtube,
  Globe,
  ChevronDown,
  Phone
} from 'lucide-react';

interface CountUpToProps {
  end: number;
  decimals?: number;
  suffix?: string;
  prefix?: string;
}

function CountUpTo({ end, decimals = 0, suffix = '', prefix = '' }: CountUpToProps) {
  const [count, setCount] = useState(0);
  const elementRef = useRef<HTMLDivElement>(null);
  const [started, setStarted] = useState(false);

  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting && !started) {
          setStarted(true);
        }
      },
      { threshold: 0.1 }
    );

    if (elementRef.current) {
      observer.observe(elementRef.current);
    }

    return () => observer.disconnect();
  }, [started]);

  useEffect(() => {
    if (!started) return;

    const duration = 1600; // 1.6s counting speed
    const startTime = performance.now();

    const animate = (currentTime: number) => {
      const elapsed = currentTime - startTime;
      const progress = Math.min(elapsed / duration, 1);
      
      const easeVal = progress * (2 - progress);
      const currentVal = easeVal * end;

      setCount(currentVal);

      if (progress < 1) {
        requestAnimationFrame(animate);
      } else {
        setCount(end);
      }
    };

    requestAnimationFrame(animate);
  }, [started, end]);

  return (
    <span ref={elementRef} className="tabular-nums">
      {prefix}{count.toLocaleString(undefined, { minimumFractionDigits: decimals, maximumFractionDigits: decimals })}{suffix}
    </span>
  );
}

export default function App() {
  // Page state
  const [loadingProgress, setLoadingProgress] = useState(0);
  const [showLoader, setShowLoader] = useState(true);
  const [loaderMsgIdx, setLoaderMsgIdx] = useState(0);
  const [isScrolled, setIsScrolled] = useState(false);
  const [scrollProgress, setScrollProgress] = useState(0);
  const [menuOpen, setMenuOpen] = useState(false);
  const [scrollTopVisible, setScrollTopVisible] = useState(false);
  
  // Custom cursor position
  const [cursorPos, setCursorPos] = useState({ x: 0, y: 0 });
  const [cursorHovered, setCursorHovered] = useState(false);

  // FAQ Accordion
  const [openFaqIdx, setOpenFaqIdx] = useState<number | null>(null);

  // Lead Form submission state
  const [formSubmitted, setFormSubmitted] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [activeSection, setActiveSection] = useState('hero');
  const [c5ModalOpen, setC5ModalOpen] = useState(false);
  const [isResourcesOpen, setIsResourcesOpen] = useState(false);

  // Message list for the initial loader screen
  const loaderMsgs = [
    'Connecting to global network…',
    'Loading 50+ country nodes…',
    'Initializing trade routes…',
    'Ready.'
  ];

  useEffect(() => {
    // 1. Loader simulation interval
    const interval = setInterval(() => {
      setLoadingProgress(prev => {
        const next = prev + Math.floor(Math.random() * 18 + 6);
        if (next >= 100) {
          clearInterval(interval);
          setTimeout(() => {
            setShowLoader(false);
          }, 400);
          return 100;
        }
        
        // Map message index relative to progress
        const msgIdx = Math.floor((next / 100) * loaderMsgs.length);
        if (msgIdx < loaderMsgs.length) {
          setLoaderMsgIdx(msgIdx);
        }
        return next;
      });
    }, 80);

    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    // 2. Custom Cursor listener
    // The page is CSS-zoomed on desktop (see --zoom in index.css), so fixed
    // positions must be divided by the zoom to line up with the mouse.
    const zoom = parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--zoom')) || 1;
    const handleMouseMove = (e: MouseEvent) => {
      setCursorPos({ x: e.clientX / zoom, y: e.clientY / zoom });
    };
    window.addEventListener('mousemove', handleMouseMove);

    // Track standard mouse-hover targets for cursor ring scaling
    const updateHoverListeners = () => {
      const targets = document.querySelectorAll('a, button, select, input, textarea, .c-card, .svc, .t-card, .office, .ctag');
      targets.forEach(el => {
        el.addEventListener('mouseenter', () => setCursorHovered(true));
        el.addEventListener('mouseleave', () => setCursorHovered(false));
      });
    };

    // Timeout to wait for DOM nodes to load
    const listenersTimeout = setTimeout(updateHoverListeners, 1000);

    return () => {
      window.removeEventListener('mousemove', handleMouseMove);
      clearTimeout(listenersTimeout);
    };
  }, [showLoader]);

  useEffect(() => {
    // 3. Scroll tracking (nav background, progress bar, back-to-top visibility)
    const handleScroll = () => {
      const scrolled = window.scrollY > 40;
      setIsScrolled(scrolled);

      // Scroll percent progress calculation
      const docHeight = document.documentElement.scrollHeight - window.innerHeight;
      const progress = docHeight > 0 ? (window.scrollY / docHeight) * 100 : 0;
      setScrollProgress(progress);

      // Back to top visible threshold
      setScrollTopVisible(window.scrollY > 500);
    };

    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  useEffect(() => {
    // 4. Custom Intersection Observer implementation for staggered scroll reveals & active section tracking
    if (showLoader) return;
    
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => {
          if (e.isIntersecting) {
            e.target.classList.add('visible');
            // Track active section for navigation highlighter linkage
            if (e.target.id) {
              setActiveSection(e.target.id);
            }
          }
        });
      },
      { threshold: 0.12 }
    );

    // Track reveal classes
    const revealElements = document.querySelectorAll('.sr, .sr-group, .reveal-h2');
    revealElements.forEach((el) => observer.observe(el));

    // Track active sections
    const sectionIds = ['hero', 'services', 'fivec', 'countries', 'about', 'resources', 'contact'];
    sectionIds.forEach(id => {
      const el = document.getElementById(id);
      if (el) observer.observe(el);
    });

    return () => {
      revealElements.forEach((el) => observer.unobserve(el));
      sectionIds.forEach(id => {
        const el = document.getElementById(id);
        if (el) observer.unobserve(el);
      });
    };
  }, [showLoader]);

  // 5. Scroll to hash after loader finishes loading
  useEffect(() => {
    if (!showLoader) {
      const hash = window.location.hash;
      if (hash) {
        if (hash === '#resources') {
          setIsResourcesOpen(true);
        } else {
          setTimeout(() => {
            const element = document.getElementById(hash.substring(1));
            if (element) {
              element.scrollIntoView({ behavior: 'smooth' });
            }
          }, 150);
        }
      }
    }
  }, [showLoader]);

  const handleFormSubmit = async (e: React.FormEvent) => {
  e.preventDefault();
  setSubmitting(true);

  const name = (document.getElementById('name-input') as HTMLInputElement).value;
  const email = (document.getElementById('email-input') as HTMLInputElement).value;
  const phone = (document.getElementById('tel-input') as HTMLInputElement).value;
  const targetMarket = (document.getElementById('target-market-select') as HTMLSelectElement).value;
  const service = (document.getElementById('service-select') as HTMLSelectElement).value;
  const description = (document.getElementById('desc-textarea') as HTMLTextAreaElement).value;
  const _hp = (document.getElementById('cv-hp-input') as HTMLInputElement).value;
  const _t = Date.now() - PAGE_OPENED_AT;

  try {
    const API_BASE = 'https://cvbackend-production-843a.up.railway.app/api/contact';
    const res = await fetch(API_BASE, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name, email, phone, targetMarket, service, description, _hp, _t }),
    });
    if (!res.ok) throw new Error('Submission failed');
    setFormSubmitted(true);
  } catch (err) {
    console.error(err);
    alert('Something went wrong submitting your enquiry. Please try calling us directly.');
  } finally {
    setSubmitting(false);
  }
};

  const openBooking = () => {
    window.open('https://wa.me/919999981613?text=' + encodeURIComponent('Hello, I would like to book a free 30-minute consultation. My preferred day and time (IST) is '), '_blank', 'noopener');
  };

  const toggleFaq = (idx: number) => {
    setOpenFaqIdx(prev => (prev === idx ? null : idx));
  };

  return (
    <div className="relative min-h-screen bg-white font-sans text-ink selection:bg-[#b8f0e6] selection:text-[#0b1528]">
      
      {/* 💻 TOP PAGE PROGRESS BAR */}
      <div 
        id="progress" 
        style={{ width: `${scrollProgress}%` }} 
      />

      {/* 🚀 SIMULATED NEON LOADER */}
      {showLoader && (
        <div id="loader" className="transition-all duration-700 ease-out">
          <div className="loader-logo opacity-100 transition-opacity duration-500 flex flex-col items-center">
            <div className="bg-white p-6 rounded-3xl shadow-[0_12px_40px_rgba(255,255,255,0.12)] flex items-center justify-center border border-slate-100/10 mb-4 scale-95 md:scale-100">
              <img src="/assets/logo.png" alt="Connect Ventures Logo" className="h-[120px] w-auto animate-[pulse_2.2s_infinite]" referrerPolicy="no-referrer" />
            </div>
          </div>
          <div className="loader-bar-track">
            <div 
              className="loader-bar" 
              style={{ width: `${loadingProgress}%` }} 
            />
          </div>
          <div className="loader-label text-xs tracking-[0.15em] text-[#5a7a96] font-mono select-none">
            {loaderMsgs[loaderMsgIdx]}
          </div>
        </div>
      )}

      {/* 🎯 CUSTOM CURSOR LAYER */}
      <div 
        className="cursor-dot max-md:hidden pointer-events-none" 
        style={{ left: `${cursorPos.x}px`, top: `${cursorPos.y}px` }} 
      />
      <div 
        className={`cursor-ring max-md:hidden pointer-events-none ${cursorHovered ? 'hovered' : ''}`} 
        style={{ left: `${cursorPos.x}px`, top: `${cursorPos.y}px` }} 
      />

      {/* 🧭 TOP UTILITY BAR — mirrors the shared header used on every other page */}
      <div className="topbar" id="topbar">
        <div className="container flex items-center justify-between w-full">
          <div className="topbar-item">
            <strong>1,100+</strong> clients served · <strong>50+</strong> countries · Chairman: <strong>Dr. Anil Gupta</strong>
          </div>
          <div className="topbar-phones">
            <a href="tel:+13022141717" className="topbar-phone select-all">
              <Phone className="topbar-phone-icon" /> +1 (302) 214-1717
            </a>
            <a href="tel:+919999981613" className="topbar-phone select-all">
              <Phone className="topbar-phone-icon" /> +91 99999 81613
            </a>
            <a className="topbar-phone" href="https://complyglobally.com/company-formation-management/?utm_source=cv&utm_medium=handoff&utm_campaign=header" target="_blank" rel="noopener">Legal and compliance: Comply Globally ↗</a>
          </div>
        </div>
      </div>

      {/* 🧭 NAVIGATION NAVBAR */}
      <nav className={`nav ${isScrolled ? 'scrolled' : ''}`} id="main-nav">
        <div className="nav-inner items-center justify-between w-full">
          <a href="#" className="nav-logo flex items-center">
            <div className="nav-logo-mark flex items-center justify-center">
              <img src="/assets/logo-mark.webp" alt="Connect Ventures Logo" className="nav-logo-svg" />
            </div>
            <div className="nav-brand">
              <div className="nav-brand-name">CONNECT VENTURES INC USA</div>
              <div className="nav-brand-tag">Your Globalization Partner</div>
            </div>
          </a>
          
          <button 
            className="hamburger bg-transparent border-0 select-none cursor-pointer flex items-center justify-center" 
            id="hamburger"
            aria-label={menuOpen ? "Close menu" : "Open menu"}
            onClick={() => setMenuOpen(!menuOpen)}
          >
            {menuOpen ? (
              <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><line x1="5" y1="5" x2="19" y2="19"/><line x1="19" y1="5" x2="5" y2="19"/></svg>
            ) : (
              <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><line x1="3" y1="6" x2="21" y2="6"/><line x1="3" y1="12" x2="21" y2="12"/><line x1="3" y1="18" x2="21" y2="18"/></svg>
            )}
          </button>
          
          <div className={`nav-links ${menuOpen ? 'open' : ''}`} id="nav-links">
            <a href="/find-partners" className="nav-link" onClick={() => setMenuOpen(false)}>Find Partners</a>
            <a href="/market-presence" className="nav-link" onClick={() => setMenuOpen(false)}>Market Presence</a>
            <a href="/go-to-market" className="nav-link" onClick={() => setMenuOpen(false)}>Go-to-Market</a>
            <a href="/deals-capital" className="nav-link" onClick={() => setMenuOpen(false)}>Deals and Capital</a>
            <a href="/countries" className="nav-link" onClick={() => setMenuOpen(false)}>Countries</a>
            <div className="nav-dropdown">
              <button type="button" className="nav-link nav-dropdown-toggle" aria-haspopup="true">About <span className="nav-caret" aria-hidden="true">&#9662;</span></button>
              <div className="nav-dropdown-menu">
                <a href="/about" className="nav-link nav-dropdown-item" onClick={() => setMenuOpen(false)}>Our Story</a>
                <a href="/dr-anil-gupta" className="nav-link nav-dropdown-item" onClick={() => setMenuOpen(false)}>Dr. Anil Gupta</a>
                <a href="/5c-model" className="nav-link nav-dropdown-item" onClick={() => setMenuOpen(false)}>The 5C Framework</a>
                <a href="/tools" className="nav-link nav-dropdown-item" onClick={() => setMenuOpen(false)}>Free Tools</a>
                <a href="/resources" className="nav-link nav-dropdown-item" onClick={() => setMenuOpen(false)}>Resources</a>
                <a href="/partners" className="nav-link nav-dropdown-item" onClick={() => setMenuOpen(false)}>Become a Partner</a>
                <a href="/contact" className="nav-link nav-dropdown-item" onClick={() => setMenuOpen(false)}>Contact</a>
              </div>
            </div>
            <a href="/tools/partner-search-brief" className="nav-link nav-links-cta" onClick={() => setMenuOpen(false)}>Start a Partner Search</a>
          </div>
          
          <a href="/tools/partner-search-brief" className="nav-cta btn-shimmer">
            Start a Partner Search
          </a>
        </div>
      </nav>

      {/* 🌌 HERO SECTION — WITH REFINED LIVE GLOBAL MOUNT ON THE RIGHT */}
      <section className="hero" id="hero">
        <div className="hero-bg">
          {/* Layered background glowing ambient spheres */}
          <div className="hero-orb orb1" />
          <div className="hero-orb orb2" />
          <div className="hero-orb orb3" />
        </div>
        <div className="hero-noise" />

        {/* Ambient SVG curved vector paths spanning outer background */}
        <svg id="hero-svg-paths" viewBox="0 0 1440 900" preserveAspectRatio="xMidYMid slice" fill="none" xmlns="http://www.w3.org/2000/svg">
          <path className="path-draw" d="M 1200 -100 Q 900 400 400 700" stroke="rgba(0,201,167,0.12)" strokeWidth="1.5" fill="none" />
          <path className="path-draw" d="M -100 600 Q 400 200 1100 350" stroke="rgba(0,112,243,0.10)" strokeWidth="1.5" fill="none" />
          <path className="path-draw" d="M 600 -50 Q 800 300 650 650" stroke="rgba(0,212,255,0.08)" strokeWidth="1" fill="none" />
          <ellipse cx="950" cy="200" rx="220" ry="220" stroke="rgba(255,255,255,0.04)" strokeWidth="1.5" fill="none" />
          <path d="M 100 100 Q 350 50 500 300" stroke="rgba(0,201,167,0.07)" strokeWidth="1" fill="none" />
          <circle r="3" fill="#00c9a7" opacity="0.9">
            <animateMotion dur="8s" repeatCount="indefinite">
              <mpath href="#path-anim-1" />
            </animateMotion>
          </circle>
          <circle r="2" fill="#00d4ff" opacity="0.7">
            <animateMotion dur="12s" repeatCount="indefinite" begin="3s">
              <mpath href="#path-anim-2" />
            </animateMotion>
          </circle>
          <defs>
            <path id="path-anim-1" d="M 1200 -100 Q 900 400 400 700" />
            <path id="path-anim-2" d="M -100 600 Q 400 200 1100 350" />
          </defs>
        </svg>

        <div className="hero-inner">
          
          {/* ✍️ LEFT COLUMN: High density headlines & text info */}
          <div className="hero-left">


            <h1 className="hero-h1 in" id="hero-h1">
              Win customers and partners
            </h1>
            <span className="hero-h1-line2 in relative block pb-2 max-w-full" id="hero-h1-line2">
              in 50+ countries
              <span className="absolute bottom-0 left-0 right-12 h-[3px] bg-gradient-to-r from-[var(--teal)] via-[var(--blue)] to-amber-400 rounded-full opacity-80" />
            </span>

            <p className="hero-subline in" id="hero-subline">
              Connect Ventures finds, vets and introduces the distributors, buyers, representatives, warehouses and investors that Indian businesses need abroad. Our sister firm, Comply Globally, keeps the legal side in order.
            </p>

            <div className="hero-btns in" id="hero-btns">
              <a href="/tools/partner-search-brief" className="btn-hero-primary btn-shimmer block text-center">
                Start a partner search &nbsp;→
              </a>
              <a href="/tools/readiness-scorecard" className="btn-hero-secondary btn-shimmer text-center" style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px' }}>
                <Briefcase className="w-4 h-4" />
                Check your readiness in 5 minutes
              </a>
            </div>

            <div className="hero-stats-row w-full in" id="hero-stats-row">
              <div className="hsr-stat">
                <div className="hsr-val"><CountUpTo end={1100} suffix="+" /></div>
                <div className="hsr-lbl">Clients served</div>
              </div>
              <div className="hsr-stat">
                <div className="hsr-val"><CountUpTo end={50} suffix="+" /></div>
                <div className="hsr-lbl">Countries</div>
              </div>
              <div className="hsr-stat">
                <div className="hsr-val"><CountUpTo end={8000} suffix="+" /></div>
                <div className="hsr-lbl">Entrepreneurs coached by Dr. Gupta</div>
              </div>
              <div className="hsr-stat">
                <div className="hsr-val"><CountUpTo end={4} suffix=" hrs" /></div>
                <div className="hsr-lbl">Business-hours response</div>
              </div>
            </div>
          </div>

          {/* 🦾 RIGHT COLUMN: REFINED PREMIUM Expansion Network Graphic */}
          <div className="hero-right w-full h-full in" id="hero-right">
            <React.Suspense fallback={null}><NetworkHero /></React.Suspense>
          </div>

        </div>

        {/* Morning Daybreak Twilight Transition Layer */}
        <div className="hero-transition-gradient" />
      </section>

      {/* 🎪 HORIZONTAL SCOPE MARQUEE */}
      <div className="marquee-wrap">
        <div className="marquee-track">
          <span className="mi"><span className="dot" />Local Representation</span>
          <span className="mi"><span className="dot" />Distributor Search</span>
          <span className="mi"><span className="dot" />Product Localization</span>
          <span className="mi"><span className="dot" />Buyers &amp; Importers</span>
          <span className="mi"><span className="dot" />Warehouse &amp; 3PL</span>
          <span className="mi"><span className="dot" />Stakeholder Search</span>
          <span className="mi"><span className="dot" />Debt Funding</span>
          <span className="mi"><span className="dot" />Joint Ventures</span>
          <span className="mi"><span className="dot" />Business Marketplace</span>
          <span className="mi"><span className="dot" />Deal Facilitation</span>
          <span className="mi"><span className="dot" />Market Research</span>
          <span className="mi"><span className="dot" />Localization</span>
          {/* Repeated items for circular infinite scrolling layout */}
          <span className="mi"><span className="dot" />Local Representation</span>
          <span className="mi"><span className="dot" />Distributor Search</span>
          <span className="mi"><span className="dot" />Product Localization</span>
          <span className="mi"><span className="dot" />Buyers &amp; Importers</span>
          <span className="mi"><span className="dot" />Warehouse &amp; 3PL</span>
          <span className="mi"><span className="dot" />Stakeholder Search</span>
          <span className="mi"><span className="dot" />Debt Funding</span>
          <span className="mi"><span className="dot" />Joint Ventures</span>
          <span className="mi"><span className="dot" />Business Marketplace</span>
          <span className="mi"><span className="dot" />Deal Facilitation</span>
          <span className="mi"><span className="dot" />Market Research</span>
          <span className="mi"><span className="dot" />Localization</span>
        </div>
      </div>

      <HomeOffer />

      {/* 🛡️ 5C EXPANSION FRAMEWORK SECTION */}
      <section className="fivec-section section" id="fivec">
        <div className="fivec-section-transition" />
        <div className="fivec-section-grid-bg" />
        <div className="wrap relative z-10">
          <div className="sh center">
            <div className="label">
              <span className="label-dot" />Proprietary framework
            </div>
            <h2 className="reveal-h2"><span className="reveal-h2-inner">The <em>5C model</em> — how we deliver global expansion</span></h2>
            <p className="sh-sub">
              The only firm delivering all five dimensions of international business simultaneously, under one roof, with one point of accountability.
            </p>
          </div>
          
          <div className="fivec-grid sr-group relative">
            {/* Scroll-triggered connecting journey line for desktop xl screens */}
            <svg className="absolute hidden xl:block inset-x-0 top-[28%] w-full h-[60px] pointer-events-none z-0">
              <path 
                d="M 110 30 C 260 -10, 340 70, 500 30 C 660 -10, 740 70, 900 30 C 1060 -10, 1140 70, 1260 30" 
                stroke="url(#grad-journey)" 
                strokeWidth="3.5" 
                className="animated-dash-path"
                fill="none" 
                opacity="0.35" 
              />
              <defs>
                <linearGradient id="grad-journey" x1="0%" y1="0%" x2="100%" y2="0%">
                  <stop offset="0%" stopColor="var(--teal)" />
                  <stop offset="50%" stopColor="var(--blue)" />
                  <stop offset="100%" stopColor="#fbbf24" />
                </linearGradient>
              </defs>
            </svg>

            {/* C1 */}
            <a 
              href="/coaching"
              className="c-card c1 sr relative overflow-hidden group hover:border-[var(--teal)] transition-all duration-300 block"
              style={{ textDecoration: 'none', color: 'inherit' }}
            >
              <div className="c-card-top-border" />
              <div className="c-top">
                <div className="c-badge">C1 — Coaching</div>
                <div className="c-name">Strategic Leadership</div>
                <div className="c-sub">For global growth</div>
              </div>
              <div className="c-body">
                <div className="c-items">
                  <div className="c-item">CEO &amp; founder coaching</div>
                  <div className="c-item">Global market entry strategy</div>
                  <div className="c-item">Leadership for global growth</div>
                  <div className="c-item">Tech product planning</div>
                  <div className="c-item">Research reports &amp; cases</div>
                </div>
              </div>
              <span className="c-cta w-full text-left bg-transparent border-none p-0 font-semibold block">
                Explore Coaching →
              </span>
            </a>

            {/* C2 */}
            <a 
              href="/consulting"
              className="c-card c2 sr sr-delay-1 relative overflow-hidden group hover:border-[var(--teal)] transition-all duration-300 block"
              style={{ textDecoration: 'none', color: 'inherit' }}
            >
              <div className="c-card-top-border" />
              <div className="c-top">
                <div className="c-badge">C2 — Consulting</div>
                <div className="c-name">Global Operations</div>
                <div className="c-sub">The backbone of expansion</div>
              </div>
              <div className="c-body">
                <div className="c-items">
                  <div className="c-item">Market research</div>
                  <div className="c-item">Pricing and margin design</div>
                  <div className="c-item">Channel design</div>
                  <div className="c-item">Localisation and brand strategy</div>
                  <div className="c-item">Commercial contracts</div>
                </div>
              </div>
              <span className="c-cta w-full text-left bg-transparent border-none p-0 font-semibold block">
                Explore Consulting →
              </span>
            </a>

            {/* C3 */}
            <a 
              href="/connecting"
              className="c-card c3 sr sr-delay-2 relative overflow-hidden group hover:border-[var(--teal)] transition-all duration-300 block"
              style={{ textDecoration: 'none', color: 'inherit' }}
            >
              <div className="c-card-top-border" />
              <div className="c-top">
                <div className="c-badge">C3 — Connecting</div>
                <div className="c-name">Global Network</div>
                <div className="c-sub">Finding the right people</div>
              </div>
              <div className="c-body">
                <div className="c-items">
                  <div className="c-item">Stakeholder hunt service</div>
                  <div className="c-item">Distributor &amp; agent search</div>
                  <div className="c-item">Investor &amp; PE/VC connect</div>
                  <div className="c-item">B2B &amp; JV matchmaking</div>
                  <div className="c-item">Govt. relations experts</div>
                </div>
              </div>
              <span className="c-cta w-full text-left bg-transparent border-none p-0 font-semibold block">
                Explore Connecting →
              </span>
            </a>

            {/* C4 */}
            <a 
              href="/collaboration"
              className="c-card c4 sr sr-delay-3 relative overflow-hidden group hover:border-[var(--teal)] transition-all duration-300 block"
              style={{ textDecoration: 'none', color: 'inherit' }}
            >
              <div className="c-card-top-border" />
              <div className="c-top">
                <div className="c-badge">C4 — Collaborating</div>
                <div className="c-name">Cross-Border Deals</div>
                <div className="c-sub">Closing deals across borders</div>
              </div>
              <div className="c-body">
                <div className="c-items">
                  <div className="c-item">Warehouse and 3PL sourcing</div>
                  <div className="c-item">Deal facilitation &amp; structuring</div>
                  <div className="c-item">SHA, term sheets, MOU drafting</div>
                  <div className="c-item">Local representatives and dealers</div>
                  <div className="c-item">Sales-partner recruitment</div>
                </div>
              </div>
              <span className="c-cta w-full text-left bg-transparent border-none p-0 font-semibold block">
                Explore Collaborating →
              </span>
            </a>

            {/* C5 */}
            <a 
              href="/co-creation"
              className="c-card c5 sr sr-delay-4 relative overflow-hidden group cursor-pointer hover:border-[var(--teal)] transition-all duration-300 block"
              style={{ textDecoration: 'none', color: 'inherit' }}
            >
              <div className="c-card-top-border" />
              <div className="c-top">
                <div className="c-badge">C5 — Co-Creating</div>
                <div className="c-name">Growth Partnerships</div>
                <div className="c-sub">Strategic co-investment</div>
              </div>
              <div className="c-body">
                <div className="c-items">
                  <div className="c-item">Strategic co-investment</div>
                  <div className="c-item">JV facilitation &amp; M&amp;A</div>
                  <div className="c-item">Syndicate leadership</div>
                  <div className="c-item">Commodity marketplace (HK)</div>
                  <div className="c-item">CV Capital debt funding</div>
                </div>
              </div>
              <span className="c-cta w-full text-left bg-transparent border-none p-0 font-semibold block">
                Explore Co-Creating →
              </span>
            </a>

            {/* C6 - Custom Advisory / CTA */}
            <div className="c-card c6 sr sr-delay-5 relative overflow-hidden group hover:border-[var(--teal)] transition-all duration-300">
              <div className="c-card-top-border bg-gradient-to-r from-[#00c9a7] to-[#29b6f6]" />
              <div className="c-top">
                <div className="c-badge bg-[#f0fdfa] text-[#008770] border border-[#00c9a7]/20 font-bold">Custom</div>
                <div className="c-name">Your Tailored Roadmap</div>
                <div className="c-sub">Consult with our execution leaders</div>
              </div>
              <div className="c-body">
                <div className="c-items">
                  <div className="c-item !text-slate-700 before:!content-['✓'] before:!text-[#00c9a7] before:font-bold">Tailored partner search</div>
                  <div className="c-item !text-slate-700 before:!content-['✓'] before:!text-[#00c9a7] before:font-bold">Custom market shortlists</div>
                  <div className="c-item !text-slate-700 before:!content-['✓'] before:!text-[#00c9a7] before:font-bold">Specialized-broker hunts</div>
                  <div className="c-item !text-slate-700 before:!content-['✓'] before:!text-[#00c9a7] before:font-bold">Custom market entry plans</div>
                  <div className="c-item !text-slate-700 before:!content-['✓'] before:!text-[#00c9a7] before:font-bold">24/7 dedicated advisor support</div>
                </div>
              </div>
              <a href="#contact" className="c-cta hover:text-[#00c9a7] transition-all duration-200">Book Custom Audit →</a>
            </div>
          </div>

          <div className="text-center mt-[28px]">
            <a 
              href="/5c-model" 
              className="color-ink hover:text-[#2dd4bf] transition-all duration-300 bg-transparent inline-flex items-center gap-[9px] py-[14px] px-[28px] text-sm font-semibold"
            >
              Explore the complete 5C framework →
            </a>
          </div>
        </div>
      </section>

      <HomeProof />

      {/* 🧭 INTEGRATIVE ACTIVE COUNTRIES */}
      <section className="countries-section section relative overflow-hidden border-t border-slate-900" id="countries">
        <div className="wrap bg-[#080c14] rounded-3xl p-8 md:p-12 border border-slate-800/40 relative z-10">
          <div className="c-intro flex flex-col md:flex-row gap-8">
            <div className="flex-1">
              <div className="label text-[#2dd4bf]">
                <span className="label-dot bg-[#2dd4bf]" />Global reach
              </div>
              <h2 className="reveal-h2 text-4xl md:text-5xl font-bold tracking-tight text-white leading-tight">
                <span className="reveal-h2-inner" style={{ color: '#ffffff' }}>
                  We are already there,<br />
                  <em className="font-serif italic text-[#2dd4bf]">waiting for you.</em>
                </span>
              </h2>
              <p className="mt-4 text-slate-400">
                Distributors, buyers, representatives, warehouses and investors for Indian businesses in 50+ countries.
              </p>
              
              <div className="c-meta flex gap-9 mt-6">
                <div>
                  <div className="val"><CountUpTo end={50} suffix="+" /></div>
                  <div className="lbl text-xs text-slate-500 uppercase tracking-widest font-semibold mt-1">Countries active</div>
                </div>
                <div>
                  <div className="val"><CountUpTo end={1100} suffix="+" /></div>
                  <div className="lbl text-xs text-slate-500 uppercase tracking-widest font-semibold mt-1">Clients served by the Group</div>
                </div>
                <div>
                  <div className="val"><CountUpTo end={3} /></div>
                  <div className="lbl text-xs text-slate-500 uppercase tracking-widest font-semibold mt-1">India offices</div>
                </div>
              </div>
            </div>
            
            <div className="flex-1">
              <p className="text-[11px] font-bold text-slate-500 uppercase tracking-wider mb-3 font-mono">
                Top destinations
              </p>
              <div className="ctags flex flex-wrap gap-2 mb-6">
                <span className="ctag feat">🇺🇸 USA</span>
                <span className="ctag feat">🇬🇧 UK</span>
                <span className="ctag feat">🇦🇪 UAE</span>
                <span className="ctag feat">🇸🇬 Singapore</span>
                <span className="ctag feat">🇨🇦 Canada</span>
                <span className="ctag feat">🇭🇰 Hong Kong</span>
                <span className="ctag ctag-india">🇮🇳 India</span>
              </div>
              
              <p className="text-[11px] font-bold text-slate-500 uppercase tracking-wider mb-3 font-mono">
                More markets
              </p>
              <div className="ctags flex flex-wrap gap-2">
                <span className="ctag">🇦🇺 Australia</span>
                <span className="ctag">🇩🇪 Germany</span>
                <span className="ctag">🇫🇷 France</span>
                <span className="ctag">🇳🇱 Netherlands</span>
                <span className="ctag">🇸🇪 Sweden</span>
                <span className="ctag">🇸🇦 Saudi Arabia</span>
                <span className="ctag">🇯🇵 Japan</span>
                <span className="ctag">🇰🇷 South Korea</span>
                <span className="ctag">🇻🇳 Vietnam</span>
                <span className="ctag">🇧🇷 Brazil</span>
                <span className="ctag">🇿🇦 S. Africa</span>
                <span className="ctag">🇲🇺 Mauritius</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ⭐ TESTIMONIAL STAR STORIES */}
      <section className="section">
        <div className="wrap">
          <div className="sh center">
            <div className="label">
              <span className="label-dot" />Client success stories
            </div>
            <h2 className="reveal-h2"><span className="reveal-h2-inner">What our clients say — <em>in their own words</em></span></h2>
          </div>
          
          <div className="t-grid">
            {/* T1 */}
            <div className="t-card sr">
              <div className="t-stars">
                <div className="t-stars-width">★★★★★</div>
              </div>
              <blockquote className="t-q">
                I could expand my business to 7 countries in 3 years just because of Connect Ventures / Comply Globally. This is what I call a true global expansion partner.
              </blockquote>
              <div className="t-name">Naveen Melant</div>
              <div className="t-role">CEO, Coretech Global</div>
              <span className="t-flag-prominent">🇺🇸 USA · 🇸🇬 Singapore · 🇨🇦 Canada</span>
            </div>

            {/* T2 */}
            <div className="t-card sr sr-delay-1">
              <div className="t-stars">
                <div className="t-stars-width">★★★★★</div>
              </div>
              <blockquote className="t-q">
                Initially I thought their brand promises were marketing jargon. After taking their services, I can say they are better than excellent in Speed, Cost Competitiveness, and Competence.
              </blockquote>
              <div className="t-name">Deepak Nirwan</div>
              <div className="t-role">Delaware Distributes</div>
              <span className="t-flag-prominent">🇺🇸 USA</span>
            </div>

            {/* T4 */}
            <div className="t-card sr sr-delay-3">
              <div className="t-stars">
                <div className="t-stars-width">★★★★★</div>
              </div>
              <blockquote className="t-q">
                Setting up our US entity was seamless — they handled every detail. Export documentation for the US and Europe was flawless. I refer all my peers to them.
              </blockquote>
              <div className="t-name">Govinda Venkatesh</div>
              <div className="t-role">CEO, AgriCrop Inc.</div>
              <span className="t-flag-prominent">🇺🇸 USA · 🇪🇺 Europe</span>
            </div>

          </div>
        </div>
      </section>

      {/* 🧭 RESOURCES & ADVISORY INTELLIGENCE CENTER (opened via drawer) */}

      {/* ✉️ CONTACT SECTION & INTERACTIVE SUBMIT */}
      <section className="contact-section section" id="contact">
        <div className="wrap">
          <div className="contact-grid">
            <div>
              <div className="label">
                <span className="label-dot" />Start your global journey today
              </div>
              <h2 className="text-3xl font-semibold mb-4 leading-tight">
                Tell us where you want to go.<br />
                <em className="font-serif italic text-teal2">We'll handle everything from there.</em>
              </h2>
              <p className="text-slate-500 mb-6 font-medium">
                Share your product and your target market, and a Connect Ventures specialist will reply within four business hours with a realistic view of how to proceed.
              </p>
              
              <div className="check-list">
                <div className="check-item">
                  <span className="check-dot">✓</span>Free 30-minute strategy call with a senior advisor
                </div>
                <div className="check-item">
                  <span className="check-dot">✓</span>Written proposal with timeline and fixed-fee quote within 48 hours
                </div>
                <div className="check-item">
                  <span className="check-dot">✓</span>No commitment required — honest guidance only
                </div>
                <div className="check-item">
                  <span className="check-dot">✓</span>Response within 4 business hours guaranteed
                </div>
              </div>
              
              <div className="directs">
                <div className="direct">📞 <a href="tel:+919999981613" className="font-bold">+91 999 998 1613</a> · <a href="tel:+919768326850" className="font-bold">+91 976 832 6850</a></div>
                <div className="direct">📞 <a href="tel:+13022141717" className="font-bold">+1 302 214 1717</a> (USA)</div>
                <div className="direct">✉ <a href="mailto:partners@theconnectventures.com" className="font-bold">partners@theconnectventures.com</a></div>
              </div>
              
              <div className="mt-6 flex">
                <button 
                  onClick={openBooking} 
                  className="fsub w-auto py-3.5 px-6 block text-center rounded-xl font-bold cursor-pointer"
                >
                  Book a free consultation on WhatsApp (IST)
                </button>
              </div>
            </div>

            <div>
              <div className="form-box border border-slate-200">
                <div className="form-title">
                  Start a partner search
                </div>
                <div className="form-sub select-none">
                  Our team responds within 4 business hours.
                </div>
                
                <form className="lead-form mt-4" noValidate onSubmit={handleFormSubmit}>
                  {/* Honeypot: hidden from people, filled in by bots */}
                  <div aria-hidden="true" style={{ position: 'absolute', left: '-10000px', width: 1, height: 1, overflow: 'hidden' }}>
                    <label>Leave this field empty <input type="text" id="cv-hp-input" name="cv_extra" tabIndex={-1} autoComplete="off" /></label>
                  </div>
                  <div className="form-row">
                    <div className="fg-floating font-sans">
                      <input type="text" id="name-input" className="fc peer" placeholder=" " required />
                      <label htmlFor="name-input" className="fl-floating">Your name *</label>
                    </div>
                    <div className="fg-floating font-sans">
                      <input type="email" id="email-input" className="fc peer" placeholder=" " required />
                      <label htmlFor="email-input" className="fl-floating">Email *</label>
                    </div>
                  </div>
                  
                  <div className="form-row">
                    <div className="fg-floating font-sans">
                      <input type="tel" id="tel-input" className="fc peer" placeholder=" " />
                      <label htmlFor="tel-input" className="fl-floating">WhatsApp / Phone</label>
                    </div>
                    <div className="fg-floating font-sans">
                      <select id="target-market-select" className="fc peer" defaultValue="" required>
                        <option value="" disabled hidden></option>
                        <option value="USA">USA</option>
                        <option value="UK">UK</option>
                        <option value="UAE">UAE / Dubai</option>
                        <option value="Singapore">Singapore</option>
                        <option value="Canada">Canada</option>
                        <option value="Australia">Australia</option>
                        <option value="Germany">Germany</option>
                        <option value="Other">Other (multiple)</option>
                      </select>
                      <label htmlFor="target-market-select" className="fl-floating">Target market *</label>
                    </div>
                  </div>
                  
                  <div className="fg-floating font-sans">
                    <select id="service-select" className="fc peer" defaultValue="" required>
                      <option value="" disabled hidden></option>
                      <option value="Find distributors or buyers abroad">Find distributors or buyers abroad</option>
                      <option value="Find suppliers or manufacturers">Find suppliers or manufacturers</option>
                      <option value="Appoint a local representative or dealer">Appoint a local representative or dealer</option>
                      <option value="Warehouse or 3PL sourcing">Warehouse or 3PL sourcing</option>
                      <option value="Market entry strategy or CEO coaching">Market entry strategy or CEO coaching</option>
                      <option value="Localisation or website for a new market">Localisation or website for a new market</option>
                      <option value="Buy, sell or merge a business">Buy, sell or merge a business</option>
                      <option value="Investors or debt funding (CV Capital)">Investors or debt funding (CV Capital)</option>
                      <option value="Find a partner in India (foreign companies)">Find a partner in India (foreign companies)</option>
                      <option value="Company formation, tax, compliance, payroll, banking or visas">Company formation, tax, compliance, payroll, banking or visas</option>
                      <option value="Not sure">Not sure</option>
                    </select>
                    <label htmlFor="service-select" className="fl-floating">Primary service *</label>
                  </div>
                  
                  <div className="fg-floating font-sans text-area-fg">
                    <textarea id="desc-textarea" className="fc peer h-[100px]" rows={3} placeholder=" "></textarea>
                    <label htmlFor="desc-textarea" className="fl-floating">Brief description</label>
                  </div>
                  
                  <button 
                    type="submit" 
                    className="fsub w-full btn-shimmer cursor-pointer select-none py-3.5 block text-center text-white font-bold transition-all duration-300 relative"
                    style={{ background: formSubmitted ? '#10b981' : '' }}
                    disabled={formSubmitted || submitting}
                  >
                    {submitting ? (
                      <span className="flex items-center justify-center gap-2">
                        <svg className="animate-spin h-5 w-5 text-white" fill="none" viewBox="0 0 24 24">
                          <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                          <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                        </svg>
                        Processing assessment...
                      </span>
                    ) : formSubmitted ? (
                      '✓ Enquiry sent — we\'ll respond within 4 business hours' 
                    ) : (
                      'Send my enquiry — get a free assessment →'
                    )}
                  </button>
                  <div className="fnote select-none mt-2.5">
                    🔒 Private and secure. We respond within 4 business hours.
                  </div>
                </form>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ❓ FAQ SECTION */}
      <section className="section">
        <div className="wrap-sm">
          <div className="sh center">
            <div className="label">
              <span className="label-dot" />Your questions answered
            </div>
            <h2>Frequently asked <em>questions</em></h2>
          </div>
          
          <div className="faq-box border border-slate-200">
            <div className="faq-item">
              <button className={`faq-q ${openFaqIdx === 0 ? 'open' : ''}`} onClick={() => toggleFaq(0)}>
                How do I find a distributor for my product in the USA, UK or UAE?
                <span className="faq-icon-wrapper">
                  <ChevronDown className={`w-4 h-4 transition-transform duration-300 ${openFaqIdx === 0 ? 'rotate-180 text-[var(--teal)]' : 'text-slate-400'}`} />
                </span>
              </button>
              <div className={`faq-a ${openFaqIdx === 0 ? 'open' : ''}`}>
                <p>Start with a written brief covering your product, margin structure, target channel and minimum order terms. A search then screens 50 to 200 candidate distributors down to 10 to 30 prospects, and a shortlist is introduced to you. First introductions usually take six to twelve weeks, depending on the market and category.</p>
              </div>
            </div>
            <div className="faq-item">
              <button className={`faq-q ${openFaqIdx === 1 ? 'open' : ''}`} onClick={() => toggleFaq(1)}>
                Distributor, agent or own subsidiary: which suits my first export market?
                <span className="faq-icon-wrapper">
                  <ChevronDown className={`w-4 h-4 transition-transform duration-300 ${openFaqIdx === 1 ? 'rotate-180 text-[var(--teal)]' : 'text-slate-400'}`} />
                </span>
              </button>
              <div className={`faq-a ${openFaqIdx === 1 ? 'open' : ''}`}>
                <p>A distributor buys and resells your goods, so it carries stock and credit risk but earns a larger margin. An agent only secures orders for a commission. A subsidiary gives full control but needs capital and people. Most Indian exporters begin with a distributor or agent and add a subsidiary once volumes justify it.</p>
              </div>
            </div>
            <div className="faq-item">
              <button className={`faq-q ${openFaqIdx === 2 ? 'open' : ''}`} onClick={() => toggleFaq(2)}>
                How much does a partner search cost, and what is a success fee?
                <span className="faq-icon-wrapper">
                  <ChevronDown className={`w-4 h-4 transition-transform duration-300 ${openFaqIdx === 2 ? 'rotate-180 text-[var(--teal)]' : 'text-slate-400'}`} />
                </span>
              </button>
              <div className={`faq-a ${openFaqIdx === 2 ? 'open' : ''}`}>
                <p>Engagements run on a paid mandate: a small sign-up fee when the search begins, and the larger part of our fee payable only when you sign a partner we introduced. Exact amounts depend on the country, product and partner type, and are set out in a written mandate before any work starts.</p>
              </div>
            </div>
            <div className="faq-item">
              <button className={`faq-q ${openFaqIdx === 3 ? 'open' : ''}`} onClick={() => toggleFaq(3)}>
                How do you vet a foreign partner before I meet them?
                <span className="faq-icon-wrapper">
                  <ChevronDown className={`w-4 h-4 transition-transform duration-300 ${openFaqIdx === 3 ? 'rotate-180 text-[var(--teal)]' : 'text-slate-400'}`} />
                </span>
              </button>
              <div className={`faq-a ${openFaqIdx === 3 ? 'open' : ''}`}>
                <p>We check legal registration, years in business, financial standing, brands carried, references from current suppliers and any litigation. For larger commitments, a due-diligence report adds credit, background and beneficial-ownership checks. You receive a short written note on each prospect before any meeting.</p>
              </div>
            </div>
            <div className="faq-item">
              <button className={`faq-q ${openFaqIdx === 4 ? 'open' : ''}`} onClick={() => toggleFaq(4)}>
                What is the difference between Connect Ventures and Comply Globally?
                <span className="faq-icon-wrapper">
                  <ChevronDown className={`w-4 h-4 transition-transform duration-300 ${openFaqIdx === 4 ? 'rotate-180 text-[var(--teal)]' : 'text-slate-400'}`} />
                </span>
              </button>
              <div className={`faq-a ${openFaqIdx === 4 ? 'open' : ''}`}>
                <p>Connect Ventures finds customers, partners, places and capital for your business abroad. Comply Globally keeps your entities legally compliant, covering incorporation, tax, secretarial work, FEMA and payroll. Both belong to Connect Ventures Group under Chairman Dr. Anil Gupta, so one team coordinates both halves.</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 📢 BOTTOM GLOBAL CTA BANNER */}
      <section className="cta-banner">
        <div className="wrap">
          <div className="label justify-center text-teal mb-4">
            <span className="label-dot" />Embark on your global journey today
          </div>
          <h2 className="text-white text-3xl font-bold leading-tight">
            Ready to Scale Globally?
          </h2>
          <p className="text-slate-400 max-w-[620px] mx-auto mt-4 mb-9 font-medium text-base leading-relaxed">
            Whether you're launching, expanding, optimizing, or transforming your business, we provide the expertise, systems, and execution needed to achieve sustainable growth.
          </p>
          
          <div className="cta-btn-group flex gap-3 justify-center flex-wrap">
            <a href="#contact" className="btn-cta-p">Book Your Consultation Today →</a>
            <a href="https://wa.me/919999981613" className="btn-cta-s" target="_blank" rel="noopener noreferrer">
              💬 WhatsApp us now
            </a>
          </div>
          
          <div className="cta-contacts flex justify-center gap-4 flex-wrap mt-[16px] text-xs font-semibold text-slate-500">
            <span className="cc">📞 <a href="tel:+919999981613" className="hover:text-teal">+91 999 998 1613</a></span>
            <span className="cc">📞 <a href="tel:+13022141717" className="hover:text-teal">+1 302 214 1717</a> (USA)</span>
            <span className="cc">✉ <a href="mailto:partners@theconnectventures.com" className="hover:text-teal">partners@theconnectventures.com</a></span>
          </div>
          <p className="cta-note font-mono text-[11.5px] mt-[14px]">
            // No commitment · Free consultation · Fixed-fee pricing · Same-day response
          </p>
        </div>
      </section>

      {/* 🏢 OFFICES */}
      <OfficesSection />

      {/* 👣 COMPREHENSIVE FOOTER */}
      <footer className="footer">
        <div className="wrap">
          <div className="footer-grid">
            <div>
              <div className="footer-brand uppercase">CONNECT VENTURES</div>
              <p className="footer-desc">
                Connect Ventures Group comprises Connect Ventures (business globalisation), Comply Globally and Align Globe (company formation and compliance), Flying Advisors (private aviation) and CV Capital (debt funding). Chairman: Dr. Anil Gupta.
              </p>
              <div className="mt-3.5 text-xs text-teal antialiased font-semibold">
                www.theconnectventures.com
              </div>
            </div>
            
            <div>
              <div className="footer-col-title">5C Services</div>
              <a href="/coaching" className="footer-link">C1 — Coaching</a>
              <a href="/consulting" className="footer-link">C2 — Consulting</a>
              <a href="/connecting" className="footer-link">C3 — Connecting</a>
              <a href="/collaboration" className="footer-link">C4 — Collaborating</a>
              <a href="/co-creation" className="footer-link">C5 — Co-Creating</a>
              <a href="/services" className="footer-link text-teal mt-1 font-semibold">All services →</a>
            </div>
            
            <div>
              <div className="footer-col-title">Expand to</div>
              <a href="/countries" className="footer-link">India to USA</a>
              <a href="/countries" className="footer-link">India to UK</a>
              <a href="/countries" className="footer-link">India to UAE</a>
              <a href="/countries" className="footer-link">India to Singapore</a>
              <a href="/countries" className="footer-link">India to Canada</a>
              <a href="/countries" className="footer-link text-teal mt-1 font-semibold">All 50+ countries →</a>
            </div>
            
            <div>
              <div className="footer-col-title">Company</div>
              <a href="/about" className="footer-link">About Us</a>
              <a href="/dr-anil-gupta" className="footer-link">Dr. Anil Gupta</a>
              <a href="/about#leadership" className="footer-link">Leadership team</a>
              <a
                href="/resources#tools"
                className="footer-link font-medium"
              >
                Tools &amp; Calculators
              </a>
              <a
                href="/resources#guides"
                className="footer-link font-medium"
              >
                Trade Guides Library
              </a>
              <a href="/faq" className="footer-link">Knowledge &amp; FAQ</a>
              <a href="#contact" className="footer-link">Contact us</a>
            </div>
          </div>
          
          <div className="footer-group">
            <div className="footer-col-title">Connect Ventures Group companies</div>
            <div className="footer-group-grid">
              <a className="footer-co" href="https://complyglobally.com/?utm_source=theconnectventures&utm_medium=referral&utm_campaign=footer_group" target="_blank" rel="noopener"><b>Comply Globally</b><span>Company formation, tax and compliance in 47+ countries</span><em>complyglobally.com ↗</em></a>
              <a className="footer-co" href="https://alignglobe.com/?utm_source=theconnectventures&utm_medium=referral&utm_campaign=footer_group" target="_blank" rel="noopener"><b>Align Globe</b><span>Company set-up abroad, FEMA filings, banking and yearly compliance for Indian founders</span><em>alignglobe.com ↗</em></a>
              <a className="footer-co" href="https://flyingadvisors.com/?utm_source=theconnectventures&utm_medium=referral&utm_campaign=footer_group" target="_blank" rel="noopener"><b>Flying Advisors</b><span>Private jet charter, empty legs and aircraft buying and selling</span><em>flyingadvisors.com ↗</em></a>
            </div>
          </div>

          <div className="footer-bottom">
            <div className="footer-copy">
              © 2026 Connect Ventures Inc. and Connect Ventures Services Pvt Ltd.
            </div>
            <div className="footer-award">
              Most Promising Service Provider of the Year 2025, BC Business Connect
            </div>
          </div>
        </div>
      </footer>

      {/* 💬 FLOATING CHAT OVERLAYS (WhatsApp & Scroll to top) */}
      
      <button 
        onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })} 
        className={`stbtn ${scrollTopVisible ? 'show' : ''}`} 
        id="stbtn"
        aria-label="Scroll back to top of page"
      >
        ↑
      </button>

      {/* C5 Co-Creating Premium Deep Dive Modal Layout */}
      <C5CoCreationModal isOpen={c5ModalOpen} onClose={() => setC5ModalOpen(false)} />

      {/* Resources & Compliance Drawer */}
      {isResourcesOpen && <React.Suspense fallback={null}><ResourcesDrawer isOpen onClose={() => setIsResourcesOpen(false)} /></React.Suspense>}

    </div>
  );
}
