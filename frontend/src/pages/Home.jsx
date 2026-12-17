import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import khelahobeEmblem from "../assets/khelahobe-emblem.png";
import { motion, useReducedMotion } from "motion/react";
import Navbar from "../components/Navbar";
import { getPublicActivities } from "../services/publicDataService";
import {
  ArrowDown,
  ArrowRight,
  ArrowUpRight,
  BadgeCheck,
  CalendarCheck,
  CheckCircle2,
  Clock3,
  Compass,
  Gamepad2,
  MapPin,
  ShieldCheck,
  Sparkles,
  Trophy,
  Users,
  WalletCards,
  Building2,
  LayoutDashboard,
  Settings2,
} from "lucide-react";

const activityVisuals = {
  badminton: { emoji: "🏸", tone: "from-sky-500/20 to-blue-600/5" },
  "table tennis": { emoji: "🏓", tone: "from-orange-500/20 to-rose-500/5" },
  football: { emoji: "⚽", tone: "from-emerald-500/20 to-teal-500/5" },
  cricket: { emoji: "🏏", tone: "from-lime-500/20 to-green-600/5" },
  basketball: { emoji: "🏀", tone: "from-orange-500/20 to-amber-500/5" },
  "gaming hub": { emoji: "🎮", tone: "from-violet-500/20 to-indigo-500/5" },
};

const getActivityVisual = (name = "") => {
  const key = name.toLowerCase();
  return Object.entries(activityVisuals).find(([label]) => key.includes(label))?.[1]
    || { emoji: "🏆", tone: "from-blue-500/20 to-cyan-500/5" };
};

const customerSteps = [
  {
    number: "01",
    icon: Compass,
    title: "Discover a venue",
    description: "Explore sports venues and compare the facilities available for your game.",
  },
  {
    number: "02",
    icon: Gamepad2,
    title: "Choose your resource",
    description: "Pick the court, ground, or playing space that fits your plans.",
  },
  {
    number: "03",
    icon: CalendarCheck,
    title: "Find a time that works",
    description: "Check the venue's availability and choose an open date and time slot.",
  },
  {
    number: "04",
    icon: WalletCards,
    title: "Request your booking",
    description: "Submit your booking and follow the advance-payment process while the venue owner verifies it.",
  },
];

const ownerFeatures = [
  { icon: Building2, title: "Venue & resource setup", text: "Create your venue profile and organize the playing spaces you offer." },
  { icon: Clock3, title: "Availability control", text: "Set operating hours, manage available slots, and block times when needed." },
  { icon: CalendarCheck, title: "Booking management", text: "Review incoming booking requests and verify advance payments." },
  { icon: Settings2, title: "A dedicated dashboard", text: "Manage important venue information and resources from one place." },
];

const platformFeatures = [
  { icon: Compass, title: "Discover with clarity", text: "Explore venues by activity and location, then review the details before choosing." },
  { icon: CalendarCheck, title: "Availability-led booking", text: "See available time slots before submitting a booking request." },
  { icon: ShieldCheck, title: "Managed platform", text: "Venue and platform information is supported by administrative review and management." },
];

function SectionHeading({ eyebrow, title, description, light = false, centered = false }) {
  return (
    <div className={`max-w-2xl ${centered ? "mx-auto text-center" : ""}`}>
      <p className={`mb-4 inline-flex items-center gap-2 text-xs font-bold uppercase tracking-[0.24em] ${light ? "text-blue-200" : "text-blue-600"}`}>
        <span className={`h-px w-7 ${light ? "bg-blue-300/70" : "bg-blue-600/50"}`} />
        {eyebrow}
      </p>
      <h2 className={`text-3xl font-extrabold leading-tight tracking-tight sm:text-4xl lg:text-[2.8rem] ${light ? "text-white" : "text-slate-950"}`}>
        {title}
      </h2>
      {description && (
        <p className={`mt-5 text-base leading-8 sm:text-lg ${light ? "text-slate-300" : "text-slate-500"}`}>
          {description}
        </p>
      )}
    </div>
  );
}

function Reveal({ children, className = "", delay = 0, reduceMotion }) {
  return (
    <motion.div
      className={className}
      initial={reduceMotion ? false : { opacity: 0, y: 28 }}
      whileInView={reduceMotion ? undefined : { opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.16 }}
      transition={{ duration: 0.65, delay, ease: [0.22, 1, 0.36, 1] }}
    >
      {children}
    </motion.div>
  );
}

function Home() {
  const [activities, setActivities] = useState([]);
  const [activitiesLoading, setActivitiesLoading] = useState(true);
  const [activitiesError, setActivitiesError] = useState("");
  const reduceMotion = useReducedMotion();
  const featuredActivities = [...activities]
    .sort((a, b) => (Number(b.booking_count) || 0) - (Number(a.booking_count) || 0))
    .slice(0, 3);

  useEffect(() => {
    let active = true;

    const fetchActivities = async () => {
      try {
        setActivitiesLoading(true);
        setActivitiesError("");
        const data = await getPublicActivities();
        if (active) setActivities(data);
      } catch (err) {
        console.error("Failed to fetch activities:", err);
        if (active) {
          setActivitiesError(
            err.response?.data?.message || "Activities could not be loaded right now."
          );
        }
      } finally {
        if (active) setActivitiesLoading(false);
      }
    };

    fetchActivities();
    return () => { active = false; };
  }, []);

  return (
    <div className="min-h-screen overflow-x-clip bg-white text-slate-900">
      <Navbar />

      {/* HERO */}
      <section className="kh-home-hero relative isolate flex min-h-[620px] items-center overflow-hidden bg-[#06172d] sm:min-h-[680px] lg:min-h-[740px]">
        <div className="absolute inset-0 -z-20 bg-cover bg-center" style={{ backgroundImage: "url('https://images.unsplash.com/photo-1574629810360-7efbbe195018?auto=format&fit=crop&w=2200&q=90')" }} />
        <div className="absolute inset-0 -z-10 bg-[linear-gradient(90deg,rgba(3,12,27,.94)_0%,rgba(4,18,39,.82)_43%,rgba(4,18,39,.42)_100%)]" />
        <div className="absolute inset-0 -z-10 bg-gradient-to-t from-[#06172d] via-transparent to-[#06172d]/25" />
        <div className="kh-hero-orb absolute -right-32 top-20 -z-10 h-96 w-96 rounded-full bg-blue-500/25 blur-[110px]" />
        <div className="kh-hero-orb kh-hero-orb-delay absolute -bottom-40 left-1/3 -z-10 h-[28rem] w-[28rem] rounded-full bg-cyan-400/15 blur-[120px]" />

        <div className="relative mx-auto grid w-full max-w-7xl items-center gap-10 px-5 pb-16 pt-16 sm:gap-14 sm:px-8 sm:pb-24 sm:pt-24 lg:grid-cols-[1.08fr_.92fr] lg:px-10 lg:pb-32 lg:pt-28">
          <div className="max-w-3xl">
            <motion.div
              initial={reduceMotion ? false : { opacity: 0, y: 18 }}
              animate={reduceMotion ? undefined : { opacity: 1, y: 0 }}
              transition={{ duration: 0.7 }}
              className="mb-7 inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-4 py-2 text-xs font-semibold tracking-wide text-blue-100 shadow-lg shadow-black/10 backdrop-blur-xl"
            >
              <Sparkles size={15} className="text-cyan-300" />
              Bangladesh's sports venue booking platform
            </motion.div>

            <motion.h1
              initial={reduceMotion ? false : { opacity: 0, y: 26 }}
              animate={reduceMotion ? undefined : { opacity: 1, y: 0 }}
              transition={{ duration: 0.8, delay: 0.08 }}
              className="max-w-3xl text-4xl font-black leading-[1.06] tracking-[-0.045em] text-white sm:text-6xl lg:text-[5.4rem]"
            >
              Your game.
              <br />
              Your place.
              <br />
              <span className="bg-gradient-to-r from-sky-300 via-blue-300 to-cyan-200 bg-clip-text text-transparent">KhelaHobe.</span>
            </motion.h1>

            <motion.p
              initial={reduceMotion ? false : { opacity: 0, y: 22 }}
              animate={reduceMotion ? undefined : { opacity: 1, y: 0 }}
              transition={{ duration: 0.75, delay: 0.2 }}
              className="mt-7 max-w-xl text-base leading-8 text-slate-200 sm:text-lg"
            >
              Finding a place to play should be simple. Discover sports venues,
              choose your playing space, check availability, and request a booking —
              all through one connected platform.
            </motion.p>

            <motion.div
              initial={reduceMotion ? false : { opacity: 0, y: 18 }}
              animate={reduceMotion ? undefined : { opacity: 1, y: 0 }}
              transition={{ duration: 0.7, delay: 0.3 }}
              className="mt-7 flex flex-col items-stretch gap-3 min-[420px]:flex-row min-[420px]:items-center sm:mt-9"
            >
              <Link to="/venues" className="kh-primary-cta group inline-flex items-center justify-center gap-3 rounded-full bg-blue-600 px-5 py-3.5 sm:px-7 sm:py-4 text-sm font-bold text-white shadow-xl shadow-blue-950/30 transition duration-300 hover:-translate-y-1 hover:bg-blue-500 hover:shadow-blue-500/30">
                Explore venues <ArrowUpRight size={18} className="transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
              </Link>
              <Link to="/register" className="inline-flex items-center justify-center gap-3 rounded-full border border-white/25 bg-white/10 px-5 py-3.5 sm:px-7 sm:py-4 text-sm font-bold text-white backdrop-blur-xl transition duration-300 hover:-translate-y-1 hover:border-white/50 hover:bg-white/15">
                Join KhelaHobe <ArrowRight size={17} />
              </Link>
            </motion.div>

            <motion.div
              initial={reduceMotion ? false : { opacity: 0 }}
              animate={reduceMotion ? undefined : { opacity: 1 }}
              transition={{ duration: 0.8, delay: 0.5 }}
              className="mt-9 flex flex-wrap items-center gap-x-5 gap-y-3 border-t sm:mt-12 border-white/15 pt-7 text-sm text-slate-300"
            >
              <span className="inline-flex items-center gap-2"><CheckCircle2 size={16} className="text-emerald-300" /> Explore venues</span>
              <span className="inline-flex items-center gap-2"><CheckCircle2 size={16} className="text-emerald-300" /> Check time slots</span>
              <span className="inline-flex items-center gap-2"><CheckCircle2 size={16} className="text-emerald-300" /> Manage bookings</span>
            </motion.div>
          </div>

          {/* Floating glass product preview */}
          <motion.div
            initial={reduceMotion ? false : { opacity: 0, x: 34, scale: 0.96 }}
            animate={reduceMotion ? undefined : { opacity: 1, x: 0, scale: 1 }}
            transition={{ duration: 0.9, delay: 0.22, ease: [0.22, 1, 0.36, 1] }}
            className="relative mx-auto w-full max-w-[490px] lg:mt-10"
          >
            <div className="absolute -inset-8 rounded-[3rem] bg-blue-500/25 blur-3xl" />
            <div className="kh-glass-panel relative rounded-[1.5rem] border border-white/25 bg-white/[0.13] p-3 shadow-2xl sm:rounded-[2rem] sm:p-4 shadow-black/30 backdrop-blur-2xl sm:p-5">
              <div className="overflow-hidden rounded-[1.45rem] border border-white/15 bg-[#071a33]/75 p-5 sm:p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-[10px] font-bold uppercase tracking-[0.22em] text-blue-200">The KhelaHobe experience</p>
                    <h2 className="mt-2 text-xl font-bold text-white sm:text-2xl">Your game, organized.</h2>
                  </div>
                  <div className="flex h-11 w-11 items-center justify-center rounded-2xl border border-white/15 bg-white/10 text-cyan-200">
                    <Trophy size={22} />
                  </div>
                </div>

                <div className="mt-6 space-y-3">
                  <div className="flex items-center gap-4 rounded-2xl border border-white/15 bg-white/[0.09] p-4 transition duration-300 hover:bg-white/[0.15]">
                    <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-blue-400/20 text-blue-100"><MapPin size={22} /></div>
                    <div className="min-w-0 flex-1">
                      <p className="text-sm font-bold text-white">Discover a place</p>
                      <p className="mt-1 text-xs text-slate-300">Explore venues and facilities</p>
                    </div>
                    <ArrowUpRight size={17} className="text-blue-200" />
                  </div>
                  <div className="flex items-center gap-4 rounded-2xl border border-white/15 bg-white/[0.09] p-4 transition duration-300 hover:bg-white/[0.15]">
                    <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-cyan-400/20 text-cyan-100"><CalendarCheck size={22} /></div>
                    <div className="min-w-0 flex-1">
                      <p className="text-sm font-bold text-white">Choose your time</p>
                      <p className="mt-1 text-xs text-slate-300">Check availability before booking</p>
                    </div>
                    <ArrowUpRight size={17} className="text-cyan-200" />
                  </div>
                  <div className="flex items-center gap-4 rounded-2xl border border-white/15 bg-white/[0.09] p-4 transition duration-300 hover:bg-white/[0.15]">
                    <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-emerald-400/20 text-emerald-100"><BadgeCheck size={22} /></div>
                    <div className="min-w-0 flex-1">
                      <p className="text-sm font-bold text-white">Track your request</p>
                      <p className="mt-1 text-xs text-slate-300">Follow the booking status</p>
                    </div>
                    <ArrowUpRight size={17} className="text-emerald-200" />
                  </div>
                </div>

                <div className="mt-5 flex items-center justify-between border-t border-white/10 pt-4">
                  <span className="text-xs text-slate-300">One platform. Two sides. One game.</span>
                  <span className="rounded-full border border-emerald-300/25 bg-emerald-300/10 px-3 py-1 text-[10px] font-bold uppercase tracking-wider text-emerald-200">Let's play</span>
                </div>
              </div>
            </div>

            <motion.div
              animate={reduceMotion ? undefined : { y: [0, -9, 0] }}
              transition={{ duration: 5, repeat: Infinity, ease: "easeInOut" }}
              className="absolute -bottom-7 -left-5 hidden items-center gap-3 rounded-2xl border border-white/60 bg-white/90 px-4 py-3 shadow-2xl shadow-slate-950/20 backdrop-blur-xl sm:flex"
            >
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-600 text-white"><Trophy size={19} /></div>
              <div>
                <p className="text-xs font-extrabold text-slate-900">Made for the love of sport</p>
                <p className="mt-0.5 text-[11px] text-slate-500">From discovery to booking</p>
              </div>
            </motion.div>
          </motion.div>
        </div>

        <a href="#introduction" className="absolute bottom-7 left-1/2 hidden -translate-x-1/2 flex-col items-center gap-2 text-[10px] font-bold uppercase tracking-[0.24em] text-white/65 transition hover:text-white sm:flex">
          Discover KhelaHobe <ArrowDown size={15} className="animate-bounce" />
        </a>
      </section>

      {/* INTRODUCTION */}
      <section id="introduction" className="relative bg-white py-16 sm:py-24 lg:py-28">
        <div className="mx-auto grid max-w-7xl items-center gap-14 px-5 sm:px-8 lg:grid-cols-[.95fr_1.05fr] lg:px-10">
          <Reveal reduceMotion={reduceMotion}>
            <SectionHeading
              eyebrow="A new way to play"
              title="So, what exactly is KhelaHobe?"
              description="KhelaHobe is a sports venue booking platform that brings players and venue owners together. It gives players a simpler way to find and request a playing slot, while giving venue owners tools to manage their facilities and bookings."
            />
            <p className="mt-7 max-w-xl text-sm leading-7 text-slate-500">
              Instead of searching in different places and contacting venues one by one,
              players can explore venue information and availability in one place.
              Owners can manage the spaces they offer through a dedicated dashboard.
            </p>
            <Link to="/venues" className="mt-8 inline-flex items-center gap-2 text-sm font-bold text-blue-700 transition hover:gap-3">
              See how venues are presented <ArrowRight size={17} />
            </Link>
          </Reveal>

          <Reveal reduceMotion={reduceMotion} delay={0.12}>
            <div className="relative mx-auto w-full max-w-xl">
              <div className="absolute -inset-5 rounded-[2.5rem] bg-gradient-to-br from-blue-100 via-cyan-50 to-indigo-100 blur-2xl" />
              <div className="relative overflow-hidden rounded-[2rem] border border-slate-200 bg-gradient-to-br from-slate-50 to-blue-50 p-5 shadow-xl shadow-blue-900/5 sm:p-7">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold uppercase tracking-[0.2em] text-blue-700">One connected ecosystem</span>
                  <span className="rounded-full bg-white px-3 py-1 text-[10px] font-bold text-slate-500 shadow-sm">KhelaHobe</span>
                </div>
                <div className="mt-7 grid grid-cols-[1fr_auto_1fr] items-center gap-3">
                  <div className="rounded-2xl border border-blue-100 bg-white p-4 text-center shadow-lg shadow-blue-900/5 transition duration-300 hover:-translate-y-1 hover:shadow-xl">
                    <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-blue-50 text-blue-700"><Users size={26} /></div>
                    <p className="mt-3 text-sm font-extrabold text-slate-900">Players</p>
                    <p className="mt-1 text-[11px] leading-5 text-slate-500">Discover & book</p>
                  </div>
                  <div className="flex flex-col items-center gap-1 text-blue-500">
                    <ArrowRight size={20} />
                    <span className="text-[9px] font-bold uppercase tracking-wider">Connect</span>
                    <ArrowRight size={20} />
                  </div>
                  <div className="rounded-2xl border border-cyan-100 bg-white p-4 text-center shadow-lg shadow-cyan-900/5 transition duration-300 hover:-translate-y-1 hover:shadow-xl">
                    <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-cyan-50 text-cyan-700"><Building2 size={26} /></div>
                    <p className="mt-3 text-sm font-extrabold text-slate-900">Venue owners</p>
                    <p className="mt-1 text-[11px] leading-5 text-slate-500">Manage & serve</p>
                  </div>
                </div>
                <div className="mt-5 rounded-2xl border border-blue-100 bg-blue-600 p-5 text-center text-white shadow-lg shadow-blue-600/20">
                  <div className="mx-auto flex h-10 w-10 items-center justify-center rounded-xl bg-white/15"><Trophy size={21} /></div>
                  <p className="mt-3 text-sm font-extrabold">A better way to bring games together</p>
                  <p className="mt-1 text-xs text-blue-100">Discover · Manage · Book · Play</p>
                </div>
              </div>
            </div>
          </Reveal>
        </div>
      </section>

      {/* ACTIVITIES */}
      <section className="relative overflow-hidden bg-[#f5f8fc] py-16 sm:py-24 lg:py-28">
        <div className="absolute -right-40 top-10 h-96 w-96 rounded-full bg-blue-100/80 blur-3xl" />
        <div className="relative mx-auto max-w-7xl px-5 sm:px-8 lg:px-10">
          <Reveal reduceMotion={reduceMotion}>
            <div className="flex flex-wrap items-end justify-between gap-6">
              <SectionHeading
                eyebrow="Made for different games"
                title="Whatever gets you moving."
                description="KhelaHobe brings different kinds of playing spaces into one discovery experience."
              />
              <Link to="/activities" className="mb-1 inline-flex items-center gap-2 rounded-full border border-slate-200 bg-white px-5 py-3 text-sm font-bold text-slate-700 shadow-sm transition duration-300 hover:-translate-y-1 hover:border-blue-200 hover:text-blue-700 hover:shadow-lg">
                Explore activities <ArrowUpRight size={17} />
              </Link>
            </div>
          </Reveal>

          <div className="mt-12 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {activitiesLoading ? (
              [1, 2, 3].map((item) => <div key={item} className="h-48 animate-pulse rounded-3xl border border-slate-200 bg-white" />)
            ) : activitiesError ? (
              <div className="col-span-full rounded-3xl border border-amber-200 bg-white p-8 text-center">
                <p className="font-semibold text-slate-800">Activities are temporarily unavailable.</p>
                <p className="mt-2 text-sm text-slate-500">{activitiesError}</p>
              </div>
            ) : activities.length ? (
              featuredActivities.map((activity, index) => {
                const visual = getActivityVisual(activity.name);
                return (
                  <Reveal key={activity.id} reduceMotion={reduceMotion} delay={index * 0.055}>
                    <Link to={`/activities/${activity.id}`} className={`kh-activity-card group relative flex min-h-[190px] flex-col justify-between overflow-hidden rounded-3xl border border-white bg-gradient-to-br ${visual.tone} p-6 shadow-sm transition duration-500 hover:-translate-y-2 hover:border-blue-200 hover:shadow-2xl hover:shadow-blue-900/10`}>
                      <div className="absolute -right-8 -top-8 h-36 w-36 rounded-full border-[22px] border-white/60 transition duration-500 group-hover:scale-125" />
                      <div className="relative flex items-start justify-between">
                        <div className="flex h-14 w-14 items-center justify-center rounded-2xl border border-white/80 bg-white/80 text-3xl shadow-sm backdrop-blur-xl transition duration-300 group-hover:rotate-[-6deg] group-hover:scale-110">{visual.emoji}</div>
                        <span className="rounded-full border border-white/80 bg-white/70 px-3 py-1 text-[10px] font-bold uppercase tracking-wider text-slate-500 backdrop-blur">{activity.category_name || "Activity"}</span>
                      </div>
                      <div className="relative mt-8 flex items-end justify-between gap-3">
                        <div>
                          <h3 className="text-xl font-extrabold text-slate-900">{activity.name}</h3>
                          <p className="mt-1 text-xs text-slate-500">Find a place to play</p>
                        </div>
                        <span className="flex h-10 w-10 items-center justify-center rounded-full bg-white text-blue-700 shadow-sm transition duration-300 group-hover:translate-x-1 group-hover:bg-blue-600 group-hover:text-white"><ArrowUpRight size={18} /></span>
                      </div>
                    </Link>
                  </Reveal>
                );
              })
            ) : (
              <div className="col-span-full rounded-3xl border border-slate-200 bg-white p-8 text-center text-sm text-slate-500">Activities will appear here when they are available.</div>
            )}
          </div>
        </div>
      </section>

      {/* CUSTOMER JOURNEY */}
      <section className="relative bg-white py-16 sm:py-24 lg:py-28">
        <div className="mx-auto max-w-7xl px-5 sm:px-8 lg:px-10">
          <Reveal reduceMotion={reduceMotion}>
            <SectionHeading
              eyebrow="For players"
              title="From 'where should we play?' to game on."
              description="The customer journey is designed to make each step clear, from discovering a venue to sending a booking request."
              centered
            />
          </Reveal>

          <div className="relative mt-16 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            <div className="absolute left-[12%] right-[12%] top-9 hidden h-px bg-gradient-to-r from-blue-100 via-blue-300 to-blue-100 lg:block" />
            {customerSteps.map((step, index) => {
              const Icon = step.icon;
              return (
                <Reveal key={step.number} reduceMotion={reduceMotion} delay={index * 0.08}>
                  <div className="kh-step-card group relative h-full rounded-3xl border border-slate-200 bg-white p-6 transition duration-500 hover:-translate-y-2 hover:border-blue-200 hover:shadow-xl hover:shadow-blue-900/5">
                    <div className="relative z-10 flex h-[4.5rem] w-[4.5rem] items-center justify-center rounded-2xl border border-blue-100 bg-blue-50 text-blue-700 shadow-sm transition duration-300 group-hover:rotate-[-5deg] group-hover:bg-blue-600 group-hover:text-white">
                      <Icon size={27} />
                    </div>
                    <p className="mt-7 text-xs font-black tracking-[0.2em] text-blue-600">STEP {step.number}</p>
                    <h3 className="mt-3 text-lg font-extrabold text-slate-900">{step.title}</h3>
                    <p className="mt-3 text-sm leading-7 text-slate-500">{step.description}</p>
                  </div>
                </Reveal>
              );
            })}
          </div>

          <Reveal reduceMotion={reduceMotion}>
            <div className="mt-10 flex flex-wrap items-center justify-between gap-5 rounded-3xl bg-[#071a33] px-7 py-7 text-white shadow-xl shadow-blue-950/10 sm:px-10">
              <div className="max-w-xl">
                <p className="text-lg font-extrabold">Ready to find your next playing space?</p>
                <p className="mt-1 text-sm text-slate-300">Start exploring venues and see what is available.</p>
              </div>
              <Link to="/venues" className="inline-flex items-center gap-2 rounded-full bg-white px-6 py-3 text-sm font-bold text-blue-800 transition duration-300 hover:-translate-y-1 hover:bg-blue-50">
                Explore venues <ArrowRight size={17} />
              </Link>
            </div>
          </Reveal>
        </div>
      </section>

      {/* OWNER EXPERIENCE */}
      <section className="relative overflow-hidden bg-[#071a33] py-24 sm:py-28">
        <div className="absolute -left-40 top-0 h-[30rem] w-[30rem] rounded-full bg-blue-600/20 blur-[120px]" />
        <div className="absolute -bottom-48 right-0 h-[30rem] w-[30rem] rounded-full bg-cyan-500/10 blur-[120px]" />
        <div className="relative mx-auto grid max-w-7xl items-center gap-14 px-5 sm:px-8 lg:grid-cols-[.9fr_1.1fr] lg:px-10">
          <Reveal reduceMotion={reduceMotion}>
            <SectionHeading
              eyebrow="For venue owners"
              title="Your venue deserves a smarter way to run."
              description="KhelaHobe is not only for players. Venue owners get a dedicated workspace to organize their facilities, control availability, and handle booking requests."
              light
            />
            <div className="mt-8 flex flex-wrap gap-3">
              <Link to="/register" className="inline-flex items-center gap-2 rounded-full bg-blue-500 px-6 py-3.5 text-sm font-bold text-white shadow-lg shadow-blue-950/30 transition duration-300 hover:-translate-y-1 hover:bg-blue-400">
                Become a venue partner <ArrowUpRight size={17} />
              </Link>
              <Link to="/login" className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/5 px-6 py-3.5 text-sm font-bold text-white backdrop-blur-xl transition hover:bg-white/10">
                Owner login <ArrowRight size={17} />
              </Link>
            </div>
            <div className="mt-10 flex items-center gap-3 text-sm text-slate-300">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-white/10 text-cyan-200"><LayoutDashboard size={20} /></div>
              <span>One dashboard for your venue operations.</span>
            </div>
          </Reveal>

          <Reveal reduceMotion={reduceMotion} delay={0.12}>
            <div className="kh-glass-panel rounded-[2rem] border border-white/15 bg-white/[0.08] p-5 shadow-2xl shadow-black/20 backdrop-blur-2xl sm:p-7">
              <div className="flex items-center justify-between border-b border-white/10 pb-5">
                <div>
                  <p className="text-[10px] font-bold uppercase tracking-[0.22em] text-blue-200">Owner workspace</p>
                  <h3 className="mt-2 text-xl font-extrabold text-white">Everything in its place.</h3>
                </div>
                <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-blue-400/15 text-blue-200"><Building2 size={22} /></div>
              </div>
              <div className="mt-5 grid gap-3 sm:grid-cols-2">
                {ownerFeatures.map((feature, index) => {
                  const Icon = feature.icon;
                  return (
                    <motion.div key={feature.title} whileHover={reduceMotion ? undefined : { y: -5, scale: 1.015 }} className="rounded-2xl border border-white/10 bg-white/[0.07] p-5 transition-colors hover:border-blue-300/30 hover:bg-white/[0.12]">
                      <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-400/15 text-blue-200"><Icon size={20} /></div>
                      <h4 className="mt-4 text-sm font-bold text-white">{feature.title}</h4>
                      <p className="mt-2 text-xs leading-6 text-slate-300">{feature.text}</p>
                    </motion.div>
                  );
                })}
              </div>
              <div className="mt-4 flex items-center gap-3 rounded-2xl border border-emerald-300/15 bg-emerald-300/[0.07] p-4">
                <ShieldCheck size={20} className="shrink-0 text-emerald-200" />
                <p className="text-xs leading-5 text-emerald-100/90">Owners can review booking requests and verify submitted advance payments from their workflow.</p>
              </div>
            </div>
          </Reveal>
        </div>
      </section>

      {/* WHY KHELAHOBE */}
      <section className="bg-[#f5f8fc] py-24 sm:py-28">
        <div className="mx-auto max-w-7xl px-5 sm:px-8 lg:px-10">
          <Reveal reduceMotion={reduceMotion}>
            <SectionHeading
              eyebrow="Built around the experience"
              title="Less searching. More playing."
              description="KhelaHobe brings the important parts of venue discovery and booking into a single, organized experience."
              centered
            />
          </Reveal>
          <div className="mt-14 grid gap-5 md:grid-cols-3">
            {platformFeatures.map((feature, index) => {
              const Icon = feature.icon;
              return (
                <Reveal key={feature.title} reduceMotion={reduceMotion} delay={index * 0.08}>
                  <div className="kh-feature-card group h-full rounded-3xl border border-slate-200/80 bg-white p-7 shadow-sm transition duration-500 hover:-translate-y-2 hover:border-blue-200 hover:shadow-2xl hover:shadow-blue-900/10">
                    <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-blue-50 text-blue-700 transition duration-300 group-hover:rotate-[-6deg] group-hover:bg-blue-600 group-hover:text-white"><Icon size={25} /></div>
                    <h3 className="mt-7 text-xl font-extrabold text-slate-900">{feature.title}</h3>
                    <p className="mt-3 text-sm leading-7 text-slate-500">{feature.text}</p>
                  </div>
                </Reveal>
              );
            })}
          </div>
        </div>
      </section>

      {/* FINAL CTA */}
      <section className="relative isolate overflow-hidden bg-[#071a33] py-24 sm:py-28">
        <div className="absolute inset-0 -z-20 bg-cover bg-center opacity-30" style={{ backgroundImage: "url('https://images.unsplash.com/photo-1521412644187-c49fa049e84d?auto=format&fit=crop&w=2000&q=85')" }} />
        <div className="absolute inset-0 -z-10 bg-gradient-to-r from-[#06172d] via-[#08234a]/95 to-blue-950/80" />
        <div className="absolute -right-24 -top-32 -z-10 h-96 w-96 rounded-full bg-blue-500/20 blur-[110px]" />
        <Reveal reduceMotion={reduceMotion}>
          <div className="mx-auto max-w-4xl px-5 text-center sm:px-8">
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl border border-white/20 bg-white/10 text-cyan-200 shadow-xl backdrop-blur-xl"><Trophy size={26} /></div>
            <p className="mt-7 text-xs font-bold uppercase tracking-[0.25em] text-blue-200">The next game starts here</p>
            <h2 className="mt-4 text-4xl font-black tracking-tight text-white sm:text-5xl lg:text-6xl">Find your game.<br /><span className="text-blue-300">Make it happen.</span></h2>
            <p className="mx-auto mt-6 max-w-2xl text-base leading-8 text-slate-300">Whether you are looking for a place to play or ready to bring your sports venue online, there is a place for you at KhelaHobe.</p>
            <div className="mt-9 flex flex-wrap justify-center gap-3">
              <Link to="/venues" className="inline-flex items-center gap-2 rounded-full bg-blue-500 px-7 py-4 text-sm font-bold text-white shadow-xl shadow-blue-950/30 transition duration-300 hover:-translate-y-1 hover:bg-blue-400">Explore venues <ArrowUpRight size={18} /></Link>
              <Link to="/register" className="inline-flex items-center gap-2 rounded-full border border-white/25 bg-white/10 px-7 py-4 text-sm font-bold text-white backdrop-blur-xl transition duration-300 hover:-translate-y-1 hover:bg-white/15">Join as a partner <ArrowRight size={17} /></Link>
            </div>
          </div>
        </Reveal>
      </section>

      {/* FOOTER */}
      <footer className="bg-[#041124] text-white">
        <div className="mx-auto grid max-w-7xl gap-12 px-5 py-14 sm:px-8 md:grid-cols-[1.4fr_.8fr_.8fr] lg:px-10">
          <div className="max-w-sm">
            <Link to="/" className="inline-flex items-center gap-3">
              <img src={khelahobeEmblem} alt="" className="h-16 w-16 shrink-0 object-contain" />
              <span className="flex flex-col leading-none">
                <span className="text-2xl font-extrabold tracking-tight text-white">Khela Hobe</span>
                <span className="mt-2 text-[9px] font-bold uppercase tracking-[0.2em] text-cyan-300">Play Beyond Limits</span>
              </span>
            </Link>
            <p className="mt-5 text-sm leading-7 text-slate-400">A connected platform for discovering sports venues, managing playing spaces, and making booking requests easier.</p>
            <p className="mt-6 text-xs font-semibold uppercase tracking-[0.18em] text-slate-500">Play beyond limits.</p>
          </div>
          <div>
            <h3 className="text-sm font-extrabold text-white">Explore</h3>
            <div className="mt-5 flex flex-col gap-3 text-sm text-slate-400">
              <Link className="transition hover:text-white" to="/">Home</Link>
              <Link className="transition hover:text-white" to="/venues">Explore venues</Link>
              <Link className="transition hover:text-white" to="/activities">Activities</Link>
            </div>
          </div>
          <div>
            <h3 className="text-sm font-extrabold text-white">Get started</h3>
            <div className="mt-5 flex flex-col gap-3 text-sm text-slate-400">
              <Link className="transition hover:text-white" to="/login">Log in</Link>
              <Link className="transition hover:text-white" to="/register">Create an account</Link>
              <Link className="transition hover:text-white" to="/register">Become a venue partner</Link>
            </div>
          </div>
        </div>
        <div className="border-t border-white/10">
          <div className="mx-auto flex max-w-7xl flex-col gap-2 px-5 py-5 text-xs text-slate-500 sm:px-8 md:flex-row md:items-center md:justify-between lg:px-10">
            <p>© {new Date().getFullYear()} KhelaHobe. All rights reserved.</p>
            <p>Made for everyone who loves the game.</p>
          </div>
        </div>
      </footer>
    </div>
  );
}

export default Home;
