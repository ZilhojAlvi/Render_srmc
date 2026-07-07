"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import {
  ArrowRight,
  Search,
  ShieldCheck,
  Building2,
  Users,
  TrendingUp,
  Sparkles,
  CalendarCheck,
  CreditCard,
  KeyRound,
  Home as HomeIcon,
  Briefcase,
} from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { PropertyCarousel } from "@/features/property/PropertyCarousel";
import { PropertyService } from "@/services/PropertyService";
import { Property } from "@/types";
import { formatNumber } from "@/utils/formatters";
import { CITIES } from "@/utils/constants";

const STEPS = [
  {
    icon: Search,
    title: "Search & compare",
    description: "Filter by type, price, beds, and city to shortlist properties that fit your brief.",
  },
  {
    icon: CalendarCheck,
    title: "Check availability",
    description: "Pick a move-in date on the live booking calendar — no double-bookings, ever.",
  },
  {
    icon: CreditCard,
    title: "Pay securely",
    description: "Complete a simulated payment and get an instant digital receipt.",
  },
  {
    icon: KeyRound,
    title: "Move in",
    description: "Track your booking status from pending to confirmed, right from your dashboard.",
  },
];

export default function HomePage() {
  const [featured, setFeatured] = useState<Property[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [stats, setStats] = useState({ properties: 0, cities: CITIES.length, agents: 0 });

  useEffect(() => {
    (async () => {
      setIsLoading(true);
      const all = await PropertyService.list();
      setFeatured(all.slice(0, 8));
      setStats({
        properties: all.length,
        cities: new Set(all.map((p) => p.city)).size,
        agents: new Set(all.map((p) => p.agentId)).size,
      });
      setIsLoading(false);
    })();
  }, []);

  return (
    <div>
      {/* ---------------- Hero ---------------- */}
      <section className="relative overflow-hidden brand-gradient">
        <div className="pointer-events-none absolute inset-0 opacity-30">
          <div className="absolute -left-24 top-10 h-72 w-72 rounded-full bg-sky-400 blur-3xl animate-float" />
          <div className="absolute right-0 top-40 h-96 w-96 rounded-full bg-brand-500 blur-3xl animate-float [animation-delay:1.5s]" />
        </div>

        <div className="relative mx-auto max-w-7xl px-6 pb-24 pt-20 sm:pt-28 lg:px-10">
          <div className="mx-auto max-w-3xl text-center">
            <span className="glass-strong inline-flex items-center gap-2 rounded-full px-4 py-1.5 text-xs font-semibold text-white animate-fade-up">
              <Sparkles size={13} className="text-gold-400" /> IDP-2 Smart Real Estate Platform
            </span>
            <h1 className="mt-6 font-display text-4xl font-extrabold leading-tight text-white sm:text-5xl lg:text-6xl animate-fade-up [animation-delay:100ms]">
              Find, book, and manage
              <br />
              property <span className="text-gold-400">without the chaos</span>
            </h1>
            <p className="mx-auto mt-5 max-w-xl text-base text-brand-100/90 sm:text-lg animate-fade-up [animation-delay:200ms]">
              SRMS connects customers, agents, and administrators on one clean
              platform — from advanced search to instant booking confirmation.
            </p>

            <div className="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row animate-fade-up [animation-delay:300ms]">
              <Link href="/properties">
                <Button variant="glass" size="lg" className="!text-white">
                  <Search size={17} /> Browse properties
                </Button>
              </Link>
              <Link href="/signup">
                <Button
                  size="lg"
                  className="bg-white text-navy-900 hover:bg-brand-100 shadow-xl shadow-navy-950/30"
                >
                  Get started free <ArrowRight size={17} />
                </Button>
              </Link>
            </div>
          </div>

          <div className="mx-auto mt-16 grid max-w-3xl grid-cols-3 gap-4 animate-fade-up [animation-delay:400ms]">
            {[
              { label: "Listings", value: `${formatNumber(stats.properties)}+`, icon: Building2 },
              { label: "Cities covered", value: stats.cities, icon: TrendingUp },
              { label: "Verified agents", value: stats.agents, icon: ShieldCheck },
            ].map((s) => (
              <div key={s.label} className="glass-strong rounded-2xl p-4 text-center text-white">
                <s.icon size={18} className="mx-auto mb-2 text-gold-400" />
                <p className="font-display text-2xl font-bold">{s.value}</p>
                <p className="text-xs text-brand-100/80">{s.label}</p>
              </div>
            ))}
          </div>
        </div>

        <svg
          className="relative block w-full text-background"
          viewBox="0 0 1440 60"
          fill="currentColor"
          preserveAspectRatio="none"
        >
          <path d="M0,32 C240,60 480,0 720,20 C960,40 1200,60 1440,24 L1440,60 L0,60 Z" />
        </svg>
      </section>

      {/* ---------------- Featured properties ---------------- */}
      <section className="mx-auto max-w-7xl px-6 pt-4 pb-20 lg:px-10">
        <div className="mb-10 flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="text-xs font-semibold uppercase tracking-widest text-brand-500">
              Handpicked
            </p>
            <h2 className="font-display text-2xl font-bold text-navy-900 dark:text-white sm:text-3xl">
              Featured properties
            </h2>
          </div>
          <Link href="/properties">
            <Button variant="outline">
              View all listings <ArrowRight size={15} />
            </Button>
          </Link>
        </div>
        <PropertyCarousel properties={featured} isLoading={isLoading} />
      </section>

      {/* ---------------- Category split ---------------- */}
      <section className="mx-auto max-w-7xl px-6 pb-20 lg:px-10">
        <div className="grid gap-5 sm:grid-cols-2">
          <Link href="/properties?type=residential">
            <Card
              hover
              className="group relative flex h-52 items-end overflow-hidden p-6 bg-gradient-to-br from-navy-800 to-navy-950"
            >
              <HomeIcon className="absolute -right-4 -top-4 text-white/10 transition-transform group-hover:scale-110" size={140} />
              <div className="relative z-10">
                <p className="text-xs font-semibold uppercase tracking-widest text-brand-300">
                  For living
                </p>
                <h3 className="mt-1 font-display text-2xl font-bold text-white">Residential</h3>
                <p className="mt-1 flex items-center gap-1 text-sm text-brand-100">
                  Apartments, villas, houses <ArrowRight size={14} />
                </p>
              </div>
            </Card>
          </Link>
          <Link href="/properties?type=commercial">
            <Card
              hover
              className="group relative flex h-52 items-end overflow-hidden p-6 bg-gradient-to-br from-brand-700 to-brand-500"
            >
              <Briefcase className="absolute -right-4 -top-4 text-white/10 transition-transform group-hover:scale-110" size={140} />
              <div className="relative z-10">
                <p className="text-xs font-semibold uppercase tracking-widest text-brand-100">
                  For business
                </p>
                <h3 className="mt-1 font-display text-2xl font-bold text-white">Commercial</h3>
                <p className="mt-1 flex items-center gap-1 text-sm text-brand-100">
                  Offices, retail, warehouses <ArrowRight size={14} />
                </p>
              </div>
            </Card>
          </Link>
        </div>
      </section>

      {/* ---------------- How it works ---------------- */}
      <section className="bg-surface-muted/60 py-20">
        <div className="mx-auto max-w-7xl px-6 lg:px-10">
          <div className="mb-12 text-center">
            <p className="text-xs font-semibold uppercase tracking-widest text-brand-500">
              The booking flow
            </p>
            <h2 className="mt-1 font-display text-2xl font-bold text-navy-900 dark:text-white sm:text-3xl">
              From search to move-in, four steps
            </h2>
          </div>
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {STEPS.map((step, i) => (
              <Card key={step.title} hover className="relative p-6 animate-fade-up" style={{ animationDelay: `${i * 100}ms` }}>
                <span className="font-display text-4xl font-extrabold text-brand-100 dark:text-white/10">
                  0{i + 1}
                </span>
                <div className="-mt-6 mb-3 flex h-11 w-11 items-center justify-center rounded-xl bg-gradient-to-br from-brand-600 to-navy-700 text-white shadow-md">
                  <step.icon size={19} />
                </div>
                <h3 className="font-display text-base font-semibold text-navy-900 dark:text-white">
                  {step.title}
                </h3>
                <p className="mt-1.5 text-sm text-navy-400">{step.description}</p>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* ---------------- CTA ---------------- */}
      <section className="mx-auto max-w-7xl px-6 py-20 lg:px-10">
        <Card className="relative overflow-hidden brand-gradient p-10 text-center sm:p-16">
          <Users className="pointer-events-none absolute -bottom-8 -left-8 text-white/10" size={180} />
          <h2 className="relative font-display text-2xl font-bold text-white sm:text-3xl">
            Ready to list, book, or manage property?
          </h2>
          <p className="relative mx-auto mt-3 max-w-xl text-sm text-brand-100">
            Join as a customer to book your next home, or as an agent to list
            and manage your portfolio — all in one dashboard.
          </p>
          <div className="relative mt-7 flex flex-col items-center justify-center gap-3 sm:flex-row">
            <Link href="/signup">
              <Button size="lg" className="bg-white text-navy-900 hover:bg-brand-100">
                Create free account <ArrowRight size={16} />
              </Button>
            </Link>
            <Link href="/properties">
              <Button variant="glass" size="lg" className="!text-white">
                Explore listings
              </Button>
            </Link>
          </div>
        </Card>
      </section>
    </div>
  );
}
