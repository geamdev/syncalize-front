'use client';

import { useEffect, useRef, useState, useCallback } from 'react';
import { motion } from 'framer-motion';
import { useAuth } from '@/lib/auth-context';
import {
  ArrowRight,
  Calendar,
  Shield,
  RefreshCw,
  Sparkle,
  Mail,
  Globe,
} from 'lucide-react';

const FRAME_COUNT = 106;

const ACCENT_TEAL = '#0d9488';
const ACCENT_TEAL_LIGHT = '#14b8a6';

export default function LandingPage() {
  return (
    <div className='min-h-screen bg-gradient-to-br from-slate-50 via-teal-50/30 to-emerald-50/20 text-slate-800 font-sans'>
      <LandingNavbar />
      <Hero />
      <ConnectedCalendars />
      <Features />
      <Testimonials />
      <FAQ />
      <FinalCTA />
      <Footer />
    </div>
  );
}

function LandingNavbar() {
  const { user } = useAuth();

  return (
    <nav className='sticky top-0 z-50 bg-white/80 backdrop-blur-lg border-b border-slate-200/50'>
      <div className='max-w-[1400px] mx-auto px-6 md:px-8 h-16 flex items-center justify-between'>
        <div className='flex items-center gap-2'>
          <div className='w-8 h-8 rounded-lg bg-gradient-to-br from-teal-500 to-emerald-600 flex items-center justify-center'>
            <Calendar size={18} className='text-white' height={18} width={18} />
          </div>
          <span className='font-bold text-slate-900 tracking-tight'>
            Syncalize
          </span>
        </div>

        <div className='hidden md:flex items-center gap-8'>
          <a
            href='#features'
            className='text-sm text-slate-500 hover:text-teal-600 transition-colors'
          >
            Features
          </a>
          <a
            href='#how-it-works'
            className='text-sm text-slate-500 hover:text-teal-600 transition-colors'
          >
            How it Works
          </a>
          <a
            href='#testimonials'
            className='text-sm text-slate-500 hover:text-teal-600 transition-colors'
          >
            Testimonials
          </a>
          <a
            href='#faq'
            className='text-sm text-slate-500 hover:text-teal-600 transition-colors'
          >
            FAQ
          </a>
        </div>

        {user ? (
          <div className='flex items-center gap-3'>
            <a
              href='/calendar'
              className='px-4 py-2 bg-gradient-to-r from-teal-500 to-emerald-500 hover:from-teal-600 hover:to-emerald-600 rounded-full text-sm font-semibold text-white transition-all flex items-center gap-2 shadow-lg shadow-teal-500/25'
            >
              Go to Calendar
              <ArrowRight size={14} />
            </a>
            <a
              href='/profile'
              className='p-2 hover:bg-teal-50 rounded-full transition-colors'
              title='Profile Settings'
            >
              <svg
                className='w-5 h-5 text-slate-600'
                fill='none'
                stroke='currentColor'
                viewBox='0 0 24 24'
              >
                <path
                  strokeLinecap='round'
                  strokeLinejoin='round'
                  strokeWidth={2}
                  d='M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z'
                />
              </svg>
            </a>
          </div>
        ) : (
          <div className='flex items-center gap-3'>
            <a
              href='/auth'
              className='text-sm text-slate-600 hover:text-teal-600 transition-colors font-medium'
            >
              Sign in
            </a>
            <a
              href='/auth'
              className='px-4 py-2 bg-gradient-to-r from-teal-500 to-emerald-500 hover:from-teal-600 hover:to-emerald-600 rounded-full text-sm font-semibold text-white transition-all shadow-lg shadow-teal-500/25'
            >
              Get Started
            </a>
          </div>
        )}
      </div>
    </nav>
  );
}

function Hero() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const sectionRef = useRef<HTMLElement>(null);
  const heroTextRef = useRef<HTMLDivElement>(null);
  const framesRef = useRef<HTMLImageElement[]>([]);
  const tickingRef = useRef(false);
  const prevFrameRef = useRef(-1);
  const loadedRef = useRef(false);
  const [loaded, setLoaded] = useState(false);
  const [loadProgress, setLoadProgress] = useState(0);
  const [visibleCards, setVisibleCards] = useState<Set<string>>(new Set());
  const prevVisibleIdsRef = useRef('');

  const annotations = [
    {
      id: 'card-1',
      show: 0.2,
      hide: 0.4,
      title: 'Connect Google Calendar',
      desc: 'Import events from all your Google calendars automatically',
    },
    {
      id: 'card-2',
      show: 0.45,
      hide: 0.65,
      title: 'Sync Apple & Outlook',
      desc: 'iCloud and Microsoft calendars flow in seamlessly',
    },
    {
      id: 'card-3',
      show: 0.7,
      hide: 0.9,
      title: 'See Everything Together',
      desc: 'One unified timeline, no more switching apps',
    },
  ];

  const drawFrame = useCallback((frameIndex: number) => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext('2d');
    const img = framesRef.current[frameIndex];
    if (!canvas || !ctx || !img || !img.complete) return;

    const dpr = window.devicePixelRatio || 1;
    const cw = window.innerWidth;
    const ch = window.innerHeight;

    ctx.clearRect(0, 0, canvas.width, canvas.height);

    const imgRatio = img.naturalWidth / img.naturalHeight;
    const canvasRatio = cw / ch;
    let drawW, drawH;

    if (canvasRatio > imgRatio) {
      drawW = cw * dpr;
      drawH = (cw / imgRatio) * dpr;
    } else {
      drawH = ch * dpr;
      drawW = ch * imgRatio * dpr;
    }

    const drawX = (canvas.width - drawW) / 2;
    const drawY = (canvas.height - drawH) / 2;

    ctx.drawImage(img, drawX, drawY, drawW, drawH);
  }, []);

  useEffect(() => {
    let loadedCount = 0;
    const imgs: HTMLImageElement[] = [];

    for (let i = 1; i <= FRAME_COUNT; i++) {
      const img = new Image();
      img.src = `/northlight-frames/frame_${String(i).padStart(4, '0')}.jpg`;
      img.onload = () => {
        loadedCount++;
        setLoadProgress(loadedCount / FRAME_COUNT);
        if (loadedCount === FRAME_COUNT) {
          loadedRef.current = true;
          setLoaded(true);
          drawFrame(0);
        }
      };
      imgs.push(img);
    }
    framesRef.current = imgs;
  }, [drawFrame]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const resizeCanvas = () => {
      const dpr = window.devicePixelRatio || 1;
      canvas.width = window.innerWidth * dpr;
      canvas.height = window.innerHeight * dpr;
      canvas.style.width = window.innerWidth + 'px';
      canvas.style.height = window.innerHeight + 'px';
      if (loadedRef.current && framesRef.current.length > 0) {
        drawFrame(prevFrameRef.current >= 0 ? prevFrameRef.current : 0);
      }
    };

    resizeCanvas();
    window.addEventListener('resize', resizeCanvas);
    return () => window.removeEventListener('resize', resizeCanvas);
  }, [drawFrame]);

  useEffect(() => {
    const handleScroll = () => {
      if (!tickingRef.current) {
        tickingRef.current = true;
        requestAnimationFrame(() => {
          const section = sectionRef.current;
          if (!section) return;

          const rect = section.getBoundingClientRect();
          const scrollableHeight = section.offsetHeight - window.innerHeight;
          const progress = Math.min(
            1,
            Math.max(0, -rect.top / scrollableHeight),
          );

          const canvas = canvasRef.current;
          const ctx = canvas?.getContext('2d');
          if (
            canvas &&
            ctx &&
            loadedRef.current &&
            framesRef.current.length > 0
          ) {
            const frameIndex = Math.min(
              FRAME_COUNT - 1,
              Math.floor(progress * FRAME_COUNT),
            );
            if (frameIndex !== prevFrameRef.current) {
              prevFrameRef.current = frameIndex;
              drawFrame(frameIndex);
            }
          }

          if (heroTextRef.current) {
            const textOpacity = Math.max(0, 1 - progress / 0.35);
            heroTextRef.current.style.opacity = String(textOpacity);
            heroTextRef.current.style.transform = `translateY(${-progress * 80}px)`;
          }

          const newVisible = new Set<string>();
          for (const ann of annotations) {
            if (progress >= ann.show && progress <= ann.hide) {
              newVisible.add(ann.id);
            }
          }
          const newIds = [...newVisible].sort().join(',');
          if (newIds !== prevVisibleIdsRef.current) {
            prevVisibleIdsRef.current = newIds;
            setVisibleCards(newVisible);
          }

          tickingRef.current = false;
        });
      }
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, [drawFrame]);

  return (
    <>
      {!loaded && (
        <div className='fixed inset-0 z-50 flex flex-col items-center justify-center bg-gradient-to-br from-slate-50 to-teal-50'>
          <div className='w-64 h-1 bg-slate-200 rounded-full overflow-hidden'>
            <div
              className='h-full rounded-full transition-all duration-300'
              style={{
                width: `${loadProgress * 100}%`,
                background: 'linear-gradient(90deg, #0d9488, #14b8a6)',
              }}
            />
          </div>
          <p className='mt-4 text-sm text-slate-500'>Loading experience...</p>
        </div>
      )}

      <section ref={sectionRef} className='scroll-animation relative'>
        <div className='sticky top-0 h-screen overflow-hidden'>
          <canvas ref={canvasRef} className='absolute inset-0' />

          <div
            ref={heroTextRef}
            className='absolute inset-0 flex flex-col items-center justify-center transition-none duration-0'
            style={{ opacity: 1 }}
          >
            <div className='max-w-[1400px] mx-auto px-6 md:px-8 w-full'>
              <div className='text-center'>
                <div className='inline-flex items-center gap-2 rounded-full bg-teal-50 border border-teal-200 px-4 py-1.5 mb-8'>
                  <Sparkle size={14} className='text-teal-600' />
                  <span className='text-xs font-medium tracking-wider uppercase text-teal-700'>
                    Now supporting Apple Calendar
                  </span>
                </div>

                <h1 className='text-5xl md:text-7xl lg:text-8xl font-bold tracking-tight leading-[1.05] mb-6 text-slate-900'>
                  All Your Calendars,
                  <br />
                  <span className='gradient-text-teal'>United</span>
                </h1>

                <p className='text-lg md:text-xl text-slate-600 max-w-2xl mx-auto mb-10 leading-relaxed'>
                  Connect your Google, Apple, and Microsoft calendars. See
                  everything in one unified view.
                </p>

                <div className='flex flex-col sm:flex-row items-center justify-center gap-4'>
                  <a
                    href='/auth'
                    className='group px-8 py-4 rounded-full bg-gradient-to-r from-teal-500 to-emerald-500 hover:from-teal-600 hover:to-emerald-600 text-white font-bold text-base flex items-center gap-3 transition-all shadow-xl shadow-teal-500/30 hover:shadow-teal-500/40 hover:scale-105'
                  >
                    Get Started Free
                    <ArrowRight
                      size={16}
                      className='group-hover:translate-x-1 transition-transform'
                    />
                  </a>
                  <a
                    href='#features'
                    className='px-8 py-4 rounded-full border-2 border-slate-300 text-slate-700 font-semibold text-base hover:bg-slate-100 hover:border-slate-400 transition-colors'
                  >
                    Learn More
                  </a>
                </div>

                <div className='mt-16 flex items-center justify-center gap-8'>
                  <div className='flex items-center gap-2 text-slate-500'>
                    <Globe size={20} />
                    <span className='text-sm font-medium'>Google</span>
                  </div>
                  <div className='w-px h-4 bg-slate-300' />
                  <div className='flex items-center gap-2 text-slate-500'>
                    <Calendar size={20} />
                    <span className='text-sm font-medium'>Apple</span>
                  </div>
                  <div className='w-px h-4 bg-slate-300' />
                  <div className='flex items-center gap-2 text-slate-500'>
                    <Mail size={20} />
                    <span className='text-sm font-medium'>Microsoft</span>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {annotations.map((ann) => (
            <div
              key={ann.id}
              className={`absolute transition-all duration-500 ${
                visibleCards.has(ann.id)
                  ? 'translate-y-0 opacity-100'
                  : 'translate-y-5 opacity-0 pointer-events-none'
              }`}
              style={{
                left: '50%',
                transform: visibleCards.has(ann.id)
                  ? 'translateX(-50%) translateY(0)'
                  : 'translateX(-50%) translateY(20px)',
                bottom: '15%',
              }}
            >
              <div className='bg-white rounded-2xl px-6 py-4 max-w-sm text-center shadow-xl border border-slate-200/50'>
                <h3 className='text-lg font-bold text-slate-900 mb-1'>
                  {ann.title}
                </h3>
                <p className='text-sm text-slate-600'>{ann.desc}</p>
              </div>
            </div>
          ))}

          <div className='absolute bottom-8 left-1/2 -translate-x-1/2 flex flex-col items-center gap-2'>
            <span className='text-xs text-slate-400 tracking-wider uppercase font-medium'>
              Scroll to explore
            </span>
            <motion.div
              animate={{ y: [0, 8, 0] }}
              transition={{
                duration: 1.5,
                repeat: Infinity,
                ease: 'easeInOut',
              }}
              className='w-5 h-8 rounded-full border-2 border-slate-300 flex items-start justify-center p-1.5'
            >
              <div className='w-1 h-2 bg-teal-500 rounded-full' />
            </motion.div>
          </div>
        </div>
      </section>
    </>
  );
}

function ConnectedCalendars() {
  const integrations = [
    {
      name: 'Google Calendar',
      icon: Globe,
      color: '#4285F4',
      events: ['60%', '85%', '70%'],
    },
    {
      name: 'Apple Calendar',
      icon: Calendar,
      color: '#007AFF',
      events: ['90%', '75%'],
    },
    {
      name: 'Outlook Calendar',
      icon: Mail,
      color: '#0078D4',
      events: ['80%', '65%', '95%'],
    },
  ];

  return (
    <section className='py-24 md:py-32 px-6 md:px-8 bg-white' id='how-it-works'>
      <div className='max-w-[1400px] mx-auto'>
        <div className='text-center mb-16'>
          <motion.span
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className='text-xs font-bold tracking-wider uppercase text-teal-600 mb-3 block'
          >
            Connected Accounts
          </motion.span>
          <motion.h2
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: 0.1 }}
            className='text-4xl md:text-5xl lg:text-6xl font-bold tracking-tight leading-[1.1] text-slate-900'
          >
            Your calendars, unified
          </motion.h2>
        </div>

        <div className='grid grid-cols-1 md:grid-cols-3 gap-6'>
          {integrations.map((item, index) => (
            <motion.div
              key={item.name}
              initial={{ opacity: 0, y: 40 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: '-50px' }}
              transition={{ delay: index * 0.1, duration: 0.6 }}
              className='bg-gradient-to-br from-slate-50 to-teal-50/30 rounded-2xl p-8 border border-slate-200/50 hover:shadow-xl hover:border-teal-200 transition-all cursor-pointer group'
            >
              <div
                className='w-14 h-14 rounded-2xl bg-gradient-to-br flex items-center justify-center mb-6 shadow-lg'
                style={{ backgroundColor: `${item.color}15` }}
              >
                <item.icon size={28} style={{ color: item.color }} />
              </div>
              <h3 className='text-xl font-bold text-slate-900 mb-4'>
                {item.name}
              </h3>
              <div className='space-y-2'>
                {item.events.map((width, i) => (
                  <div key={i} className='h-2 rounded-full bg-slate-200'>
                    <div
                      className='h-full rounded-full bg-gradient-to-r from-teal-400 to-emerald-400'
                      style={{ width: width }}
                    />
                  </div>
                ))}
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}

function Features() {
  const features = [
    {
      icon: Calendar,
      title: 'Unified Calendar View',
      description:
        'See all your events from Google, Apple, and Outlook in one single timeline. No more switching between apps.',
      color: 'teal',
    },
    {
      icon: RefreshCw,
      title: 'Real-time Sync',
      description:
        'Events sync automatically every 5 minutes. You can also trigger a manual sync anytime.',
      color: 'emerald',
    },
    {
      icon: Shield,
      title: 'Secure Encryption',
      description:
        'Your OAuth tokens are encrypted with AES-256. We never store your credentials in plain text.',
      color: 'cyan',
    },
    {
      icon: Sparkle,
      title: 'Smart Notifications',
      description:
        'Get intelligent reminders that span across all your calendars. Never miss an important event.',
      color: 'teal',
    },
  ];

  const colorMap: Record<string, { bg: string; icon: string; text: string }> = {
    teal: { bg: 'bg-teal-50', icon: 'text-teal-600', text: 'text-teal-700' },
    emerald: {
      bg: 'bg-emerald-50',
      icon: 'text-emerald-600',
      text: 'text-emerald-700',
    },
    cyan: { bg: 'bg-cyan-50', icon: 'text-cyan-600', text: 'text-cyan-700' },
  };

  return (
    <section
      className='py-24 md:py-32 px-6 md:px-8 bg-gradient-to-br from-teal-50/50 via-white to-emerald-50/30'
      id='features'
    >
      <div className='max-w-[1400px] mx-auto'>
        <div className='text-center mb-16'>
          <motion.span
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className='text-xs font-bold tracking-wider uppercase text-teal-600 mb-3 block'
          >
            Features
          </motion.span>
          <motion.h2
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: 0.1 }}
            className='text-4xl md:text-5xl lg:text-6xl font-bold tracking-tight leading-[1.1] text-slate-900'
          >
            Everything you need to
            <br />
            <span className='gradient-text-teal'>stay organized</span>
          </motion.h2>
        </div>

        <div className='grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5'>
          {features.map((feature, index) => {
            const colors = colorMap[feature.color] || colorMap.teal;
            return (
              <motion.div
                key={feature.title}
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: '-50px' }}
                transition={{ delay: index * 0.08, duration: 0.5 }}
                className='group relative rounded-2xl overflow-hidden bg-white border border-slate-200/50 p-6 hover:shadow-xl hover:border-teal-200 transition-all'
              >
                <div
                  className={`w-10 h-10 rounded-xl ${colors.bg} flex items-center justify-center mb-4`}
                >
                  <feature.icon size={20} className={colors.icon} />
                </div>
                <h3 className='text-lg font-bold text-slate-900 mb-2'>
                  {feature.title}
                </h3>
                <p className='text-sm text-slate-600 leading-relaxed'>
                  {feature.description}
                </p>
              </motion.div>
            );
          })}
        </div>
      </div>
    </section>
  );
}

function Testimonials() {
  const testimonials = [
    {
      quote:
        'Syncalize has been a game-changer for my productivity. I no longer have to check three different calendars every morning.',
      author: 'Sarah Chen',
      role: 'Product Manager at TechCorp',
      color: 'teal',
    },
    {
      quote:
        'The unified view is so clean and intuitive. I love that it just works without me having to think about it.',
      author: 'Marcus Thompson',
      role: 'Founder at StartupXYZ',
      color: 'emerald',
    },
    {
      quote:
        'Finally, one place to see all my meetings. The sync is fast and reliable.',
      author: 'Elena Rodriguez',
      role: 'Design Lead at AgencyCo',
      color: 'cyan',
    },
  ];

  const colorMap = {
    teal: 'from-teal-400 to-teal-500',
    emerald: 'from-emerald-400 to-emerald-500',
    cyan: 'from-cyan-400 to-cyan-500',
  };

  return (
    <section className='py-24 md:py-32 px-6 md:px-8 bg-white' id='testimonials'>
      <div className='max-w-[1400px] mx-auto'>
        <div className='text-center mb-16'>
          <motion.span
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className='text-xs font-bold tracking-wider uppercase text-teal-600 mb-3 block'
          >
            Testimonials
          </motion.span>
          <motion.h2
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: 0.1 }}
            className='text-4xl md:text-5xl lg:text-6xl font-bold tracking-tight leading-[1.1] text-slate-900'
          >
            Loved by thousands
          </motion.h2>
        </div>

        <div className='grid grid-cols-1 md:grid-cols-3 gap-6'>
          {testimonials.map((testimonial, index) => (
            <motion.div
              key={testimonial.author}
              initial={{ opacity: 0, y: 40 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: '-50px' }}
              transition={{ delay: index * 0.1, duration: 0.5 }}
              className='bg-gradient-to-br from-slate-50 to-teal-50/30 rounded-2xl p-7 border border-slate-200/50'
            >
              <p className='text-slate-700 leading-relaxed mb-6 text-sm'>
                &ldquo;{testimonial.quote}&rdquo;
              </p>
              <div className='flex items-center gap-3'>
                <div
                  className={`w-10 h-10 rounded-full bg-gradient-to-br ${colorMap[testimonial.color as keyof typeof colorMap]} flex items-center justify-center text-white font-bold text-sm`}
                >
                  {testimonial.author.charAt(0)}
                </div>
                <div>
                  <p className='font-bold text-slate-900 text-sm'>
                    {testimonial.author}
                  </p>
                  <p className='text-xs text-slate-500'>{testimonial.role}</p>
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}

function FAQ() {
  const [openIndex, setOpenIndex] = useState<number | null>(0);

  const faqs = [
    {
      question: 'How does Syncalize sync my calendars?',
      answer:
        'We use official OAuth connections to Google Calendar, Apple Calendar (via iCloud), and Microsoft Outlook. Your credentials are encrypted and stored securely. Events are synced every 5 minutes automatically.',
    },
    {
      question: 'Is my data secure?',
      answer:
        'Yes. All OAuth tokens are encrypted using AES-256 encryption. We never store your credentials in plain text, and all data is transmitted over secure HTTPS connections.',
    },
    {
      question: 'Can I use Syncalize for free?',
      answer:
        'Yes! Syncalize offers a generous free tier that includes connecting up to 3 calendar accounts with unlimited sync. Premium plans add more accounts and advanced features.',
    },
    {
      question: 'What happens if I lose internet connection?',
      answer:
        'Syncalize works offline for viewing your cached calendar data. Changes sync automatically when your connection is restored.',
    },
  ];

  return (
    <section
      className='py-24 md:py-32 px-6 md:px-8 bg-gradient-to-br from-teal-50/50 via-white to-emerald-50/30'
      id='faq'
    >
      <div className='max-w-[800px] mx-auto'>
        <div className='text-center mb-16'>
          <motion.h2
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className='text-4xl md:text-5xl font-bold tracking-tight leading-[1.1] text-slate-900'
          >
            Common questions
          </motion.h2>
        </div>

        <div className='space-y-3'>
          {faqs.map((faq, index) => (
            <motion.div
              key={index}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: index * 0.05 }}
              className='rounded-xl overflow-hidden bg-white border border-slate-200/50 shadow-sm'
            >
              <button
                onClick={() => setOpenIndex(openIndex === index ? null : index)}
                className='w-full px-6 py-5 flex items-center justify-between text-left hover:bg-teal-50/50 transition-colors'
              >
                <span className='font-semibold text-slate-900 pr-4'>
                  {faq.question}
                </span>
                <ArrowRight
                  size={18}
                  className={`text-teal-500 flex-shrink-0 transition-transform duration-300 ${
                    openIndex === index ? 'rotate-90' : ''
                  }`}
                />
              </button>
              {openIndex === index && (
                <div className='px-6 pb-5'>
                  <p className='text-sm text-slate-600 leading-relaxed'>
                    {faq.answer}
                  </p>
                </div>
              )}
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}

function FinalCTA() {
  return (
    <section className='py-24 md:py-40 px-6 md:px-8 relative overflow-hidden bg-gradient-to-br from-teal-600 via-teal-700 to-emerald-700'>
      <div className='absolute inset-0'>
        <div className='absolute top-1/4 left-1/4 w-96 h-96 bg-white/10 rounded-full blur-[120px]' />
        <div className='absolute bottom-1/4 right-1/4 w-96 h-96 bg-emerald-400/20 rounded-full blur-[120px]' />
      </div>

      <div className='max-w-[1000px] mx-auto relative'>
        <div className='text-center'>
          <h2 className='text-5xl md:text-6xl lg:text-7xl font-bold tracking-tight leading-[1.05] mb-6 text-white'>
            Ready to simplify
            <br />
            <span className='text-emerald-200'>your schedule?</span>
          </h2>

          <p className='text-lg md:text-xl text-teal-100 max-w-xl mx-auto mb-10 leading-relaxed'>
            Join thousands of people who have already unified their calendars
            with Syncalize
          </p>

          <div className='flex flex-col sm:flex-row items-center justify-center gap-4'>
            <a
              href='/auth'
              className='group px-8 py-4 rounded-full bg-white hover:bg-emerald-50 text-teal-700 font-bold text-base flex items-center gap-3 transition-all shadow-xl hover:scale-105'
            >
              Get Started Free
              <ArrowRight
                size={16}
                className='group-hover:translate-x-1 transition-transform'
              />
            </a>
          </div>
        </div>

        <motion.div
          initial={{ opacity: 0, y: 40 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ delay: 0.4 }}
          className='mt-24 grid grid-cols-2 md:grid-cols-4 gap-8 text-center'
        >
          {[
            { value: '50K+', label: 'Active Users' },
            { value: '3', label: 'Calendar Providers' },
            { value: '99.9%', label: 'Uptime' },
            { value: 'AES-256', label: 'Encryption' },
          ].map((stat) => (
            <div key={stat.label}>
              <p className='text-3xl md:text-4xl font-bold text-white mb-1'>
                {stat.value}
              </p>
              <p className='text-xs text-teal-200 tracking-wider uppercase font-medium'>
                {stat.label}
              </p>
            </div>
          ))}
        </motion.div>
      </div>
    </section>
  );
}

function Footer() {
  return (
    <footer className='py-16 px-6 md:px-8 bg-slate-900'>
      <div className='max-w-[1400px] mx-auto'>
        <div className='flex flex-col md:flex-row items-center justify-between gap-8'>
          <div className='flex items-center gap-2'>
            <div className='w-8 h-8 rounded-lg bg-gradient-to-br from-teal-400 to-emerald-500 flex items-center justify-center'>
              <Calendar size={18} className='text-white' />
            </div>
            <span className='font-bold text-white tracking-tight'>
              Syncalize
            </span>
          </div>

          <p className='text-sm text-slate-400'>
            &copy; 2026 Syncalize. All rights reserved.
          </p>
        </div>
      </div>
    </footer>
  );
}
