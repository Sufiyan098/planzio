# app/page.jsx - Landing Page Analysis

## Overview
The landing page is the main entry point of the PlanZio website, featuring hero sections, feature highlights, pricing, and call-to-action areas. It's a client-side rendered page (`"use client"`) using Framer Motion for animations.

---

## "use client" Directive

```javascript
"use client";
import { useState, useEffect, useRef } from "react";
```

### Why "use client"?
This directive tells Next.js to render this component client-side instead of server-side. Required because:
- Uses browser APIs (`useRef`, `window.scrollY`)
- Uses Framer Motion animations
- Uses DOM event listeners

---

## Imports

```javascript
import Head from "next/head";
import Link from "next/link";
import Image from "next/image";
import { motion, useInView, useAnimation } from "framer-motion";
import "./home.css";
import Marquee from "@/components/Home/Marquee";
import Navbar from "@/components/Home/Navbar";
import Footer from "@/components/Home/Footer";
import DividerBtn from "@/components/ui/DividerBtn";
import StatsCard from "@/components/Home/StatsCard";
import SphereCanvas from "@/components/ui/SphereCanvas";
```

| Import | Purpose |
|--------|---------|
| **Head** | SEO meta tags |
| **Link** | Client-side navigation |
| **Image** | Optimized image loading |
| **motion, useInView, useAnimation** | Framer Motion animations |
| **home.css** | Page-specific styles |
| **Marquee** | Scrolling logo strip |
| **Navbar, Footer** | Layout components |
| **DividerBtn** | Section divider with label |
| **StatsCard** | Statistics display card |
| **SphereCanvas** | 3D animated sphere |

---

## Main Component

```javascript
export default function Home() {
```

### State Management

```javascript
  const ref = useRef(null);
  const isInView = useInView(ref, { once: false });
```

- **ref**: Reference to scroll tracking element
- **isInView**: Boolean for intersection observer

---

## Static Data

```javascript
  const text = `Transform your study habits with PlanZio...`;
```

**Purpose**: Text displayed with scroll-triggered animations.

---

## Stats Data

```javascript
  const stats = [
    {
      title: "Knowledge Units",
      number: "1M+",
      iconSrc: "/images/icon-about-item-1.svg",
    },
    // ... 3 more stats
  ];
```

| Stat | Icon | Purpose |
|------|------|---------|
| **Knowledge Units** | SVG 1 | Content library size |
| **Active Learners** | SVG 2 | User base |
| **AI Interactions** | SVG 3 | Chat activity |
| **Hours Optimized** | SVG 4 | Time saved |

---

## Pricing Plans Data

```javascript
  const pricingPlans = [
    {
      name: "Free Tier",
      price: "$0",
      description: "Perfect for students...",
      features: ["Up to 3 Document Uploads", ...],
      cta: "Get Started",
      highlight: false,
      link: "/start"
    },
    {
      name: "Pro Learner",
      price: "$12",
      period: "/month",
      description: "Unlock the full power...",
      features: [...],
      cta: "Go Pro",
      highlight: true,  // Highlighted card
      link: "/start"
    },
    // ... Academic Excellence
  ];
```

### Pricing Structure

| Plan | Price | Period | Highlight | Key Features |
|------|-------|--------|-----------|--------------|
| **Free Tier** | $0 | - | No | 3 uploads, Basic tutor |
| **Pro Learner** | $12 | /month | Yes (scaled, shadow) | Unlimited, Priority |
| **Academic Excellence** | $29 | /month | No | Dedicated coach |

---

## AnimatedText Component

```javascript
  const AnimatedText = ({ text }) => {
    const controls = useAnimation();
    const ref = useRef(null);
    const [scrollDir, setScrollDir] = useState("down");

    useEffect(() => {
      let lastScrollY = window.scrollY;
      const handleScroll = () => {
        const currentScrollY = window.scrollY;
        setScrollDir(currentScrollY > lastScrollY ? "down" : "up");
        lastScrollY = currentScrollY;
      };
      window.addEventListener("scroll", handleScroll);
      return () => window.removeEventListener("scroll", handleScroll);
    }, []);

    useEffect(() => {
      const observer = new IntersectionObserver(
        ([entry]) => {
          if (entry.isIntersecting && scrollDir === "down") {
            controls.start((i) => ({
              opacity: 1,
              y: 0,
              transition: { delay: i * 0.01, duration: 0.9 },
            }));
          } else if (!entry.isIntersecting) {
            controls.start({ opacity: 0, y: 20 });
          }
        },
        { threshold: 0.1 }
      );
      if (ref.current) observer.observe(ref.current);
      return () => ref.current && observer.unobserve(ref.current);
    }, [controls, scrollDir]);

    return (
      <p className="text-4xl ...">
        {text.split(" ").map((word, index) => (
          <motion.span key={index} custom={index} animate={controls}>
            {word}{" "}
          </motion.span>
        ))}
      </p>
    );
  };
```

### Animation Mechanism

1. **Scroll Tracking**: Listens to scroll direction
2. **Intersection Observer**: Triggers animation when visible
3. **Per-Word Animation**: Each word animated with stagger delay
4. **Scroll Direction Check**: Only animates when scrolling down

### Animation Values

| Property | Value | Effect |
|----------|-------|--------|
| **opacity** | 0 → 1 | Fade in |
| **y** | 20 → 0 | Slide up |
| **delay** | i * 0.01 | Stagger per word |
| **duration** | 0.9s | Animation speed |
| **threshold** | 0.1 | Trigger at 10% visible |

---

## Hero Section

```javascript
      <section className="relative pt-48 pb-32 overflow-hidden">
        {/* Background Glows */}
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-full h-full pointer-events-none">
          <div className="absolute top-[-15%] left-0 w-[45%] h-[45%] bg-cyan-500/10 rounded-full blur-[140px]"></div>
          <div className="absolute bottom-[15%] right-[-5%] w-[40%] h-[40%] bg-[#A93E17]/10 rounded-full blur-[140px]"></div>
        </div>
```

### Background Effects

| Element | Position | Color | Effect |
|---------|----------|-------|--------|
| **Cyan Glow** | Top-left | `rgba(34, 211, 238, 0.1)` | Radial gradient blur |
| **Orange Glow** | Bottom-right | `rgba(169, 62, 23, 0.1)` | Radial gradient blur |

---

## Hero Content

```javascript
        <div className="max-w-7xl mx-auto px-5 grid lg:grid-cols-2 gap-12 items-center">
          <div className="text-left flex flex-col gap-8">
            {/* Badge */}
            <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} ...>
              <span className="w-2 h-2 bg-cyan-400 rounded-full animate-pulse"></span>
              <span className="text-sm font-medium text-gray-300 tracking-wide">
                Now with GPT-4o Powered Tutor
              </span>
            </motion.div>

            {/* Headline */}
            <motion.h1 initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} ...>
              Study Smarter, <br />
              <span className="text-gradient-cyan">Not Longer.</span>
            </motion.h1>

            {/* Description */}
            <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.3, ... }}>
              The only platform that seamlessly bridges...
            </motion.p>

            {/* CTA Buttons */}
            <div className="hero-cta-group pt-4">
              <Link href="/start" className="primary-btn bg-gradient-to-r ...">
                <i className="fas fa-calendar-check"></i>
                Start Planning Now
              </Link>
              <Link href="/about" className="btn-glass ...">
                Learn How it Works
              </Link>
            </div>
```

### Hero Elements

| Element | Animation | Purpose |
|---------|-----------|---------|
| **Badge** | fade + slide up | Feature announcement |
| **Headline** | fade + slide left | Main title |
| **Description** | fade in | Value proposition |
| **CTA Buttons** | - | Navigation |

---

## 3D Sphere

```javascript
            <motion.div initial={{ opacity: 0, scale: 0.85 }} animate={{ opacity: 1, scale: 1 }} ...>
              <div className="hero-sphere relative">
                <div className="absolute inset-0 bg-gradient-to-tr from-cyan-500/20 to-transparent rounded-full blur-3xl pulse-glow"></div>
                <div className="rounded-full overflow-hidden scale-110">
                  <SphereCanvas scale={1.2} />
                </div>
              </div>
            </motion.div>
```

### Sphere Configuration

| Prop | Value | Purpose |
|------|-------|---------|
| **scale** | 1.2 | Size multiplier |
| **initial opacity** | 0 | Start invisible |
| **initial scale** | 0.85 | Start smaller |
| **animate opacity** | 1 | Fade in |
| **animate scale** | 1 | Scale to normal |
| **duration** | 1s | Animation duration |

---

## Core Value Proposition Section

```javascript
        <section className="py-24" id="features">
          <div className="max-w-6xl mx-auto px-5">
            <div className="text-center mb-20">
              <DividerBtn label="Why PlanZio?" />
              <h2 className="text-5xl md:text-6xl font-bold mt-8">Your Academic Command Center</h2>
              <p className="text-gray-400 max-w-2xl mx-auto mt-6 text-lg">
                Stop jumping between calendar apps...
              </p>
            </div>

            <div className="grid lg:grid-cols-3 gap-8">
              {[
                {
                  title: "Document-Grounded AI",
                  desc: "Upload your syllabus...",
                  icon: "fa-file-shield",
                  color: "cyan"
                },
                // ... 2 more features
              ].map((feature, i) => (
                <div key={i} className="glass-card p-10 rounded-3xl border ...">
                  <div className="w-16 h-16 rounded-2xl bg-white/5 flex items-center justify-center mb-8 group-hover:bg-cyan-500/10 ...">
                    <i className={`fas ${feature.icon} text-2xl text-cyan-400`}></i>
                  </div>
                  <h3 className="text-2xl font-bold mb-4">{feature.title}</h3>
                  <p className="text-gray-400 leading-relaxed text-lg">{feature.desc}</p>
                </div>
              ))}
            </div>
          </div>
        </section>
```

### Features Grid

| Feature | Icon | Description |
|---------|------|-------------|
| **Document-Grounded AI** | `fa-file-shield` | Upload materials, get specific answers |
| **Dynamic Smart Planner** | `fa-calendar-day` | Auto-adjusting schedules |
| **Context-Aware Tutoring** | `fa-brain` | AI remembers your progress |

---

## Process Section (Step-by-Step)

```javascript
        <section className="py-24 bg-white/[0.02]">
          <div className="flex flex-col md:flex-row items-end justify-between mb-16 gap-6">
            <div className="max-w-2xl">
              <DividerBtn label="The Process" />
              <h2 className="text-5xl font-bold mt-6">From Overwhelmed to Organized in Minutes</h2>
            </div>
            <Link href="/planner" className="text-cyan-400 font-semibold ...">
              Get Started Now <i className="fas fa-arrow-right text-sm"></i>
            </Link>
          </div>

          <div className="grid md:grid-cols-4 gap-4">
            {[
              { step: "01", title: "Ingest", desc: "Upload your PDFs..." },
              { step: "02", title: "Analyze", desc: "AI identifies..." },
              { step: "03", title: "Plan", desc: "Auto-generate..." },
              { step: "04", title: "Master", desc: "Interactive chat..." }
            ].map((item, i) => (
              <div key={i} className="relative p-8 glass-card border border-white/5 ...">
                <div className="text-5xl font-black text-white/5 absolute -top-2 -right-2 group-hover:text-cyan-500/10 ...">
                  {item.step}
                </div>
                <h4 className="text-xl font-bold mb-3 mt-4 text-cyan-400">{item.title}</h4>
                <p className="text-gray-400 text-sm leading-relaxed">{item.desc}</p>
              </div>
            ))}
          </div>
        </section>
```

### 4-Step Process

| Step | Number | Description |
|------|--------|-------------|
| **Ingest** | 01 | Upload documents |
| **Analyze** | 02 | AI processes content |
| **Plan** | 03 | Generate schedule |
| **Master** | 04 | Chat with AI |

---

## Stats Section

```javascript
        <section className="py-32 relative overflow-hidden">
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-full h-full bg-cyan-500/5 blur-[120px] rounded-full ..."></div>
          <div className="max-w-6xl mx-auto px-5">
            <div className="text-center mb-16">
              <DividerBtn label="Impact" />
              <AnimatedText text={text} />
            </div>

            <div className="grid grid-cols-2 lg:grid-cols-4 gap-8">
              {stats.map((item, index) => (
                <div key={index} className="text-center">
                  <h3 className="text-5xl md:text-6xl font-bold mb-3 text-gradient-cyan">{item.number}</h3>
                  <p className="text-gray-500 font-medium tracking-wide uppercase text-sm">{item.title}</p>
                </div>
              ))}
            </div>
          </div>
        </section>
```

---

## Pricing Section

```javascript
        <section className="py-24 px-5" id="pricing">
          <div className="max-w-6xl mx-auto">
            <div className="text-center mb-20">
              <DividerBtn label="Pricing" />
              <h2 className="text-5xl font-bold mt-8 mb-6">Invest in Your Education</h2>
            </div>

            <div className="grid md:grid-cols-3 gap-8">
              {pricingPlans.map((plan, i) => (
                <div key={i} className={`relative p-10 rounded-[2rem] border transition-all duration-300 ${
                  plan.highlight 
                    ? "bg-gradient-to-b from-white/10 to-white/5 border-cyan-500/50 scale-105 z-10 shadow-2xl shadow-cyan-500/10" 
                    : "bg-white/5 border-white/10 hover:border-white/20"
                }`}>
                  {plan.highlight && (
                    <div className="absolute -top-4 left-1/2 -translate-x-1/2 bg-cyan-500 text-black text-xs font-bold px-4 py-1.5 rounded-full uppercase tracking-widest">
                      Most Popular
                    </div>
                  )}
                  {/* Plan content */}
                </div>
              ))}
            </div>
          </div>
        </section>
```

### Pricing Card States

| State | Border | Background | Scale | Shadow |
|------|--------|------------|-------|--------|
| **Default** | white/10 | white/5 | 1 | none |
| **Highlighted** | cyan-500/50 | gradient | 1.05 | cyan shadow |

---

## CTA Final Section

```javascript
        <section className="py-32">
          <div className="max-w-5xl mx-auto px-5">
            <div className="bg-gradient-to-br from-[#15399A]/20 to-[#A93E17]/20 border border-white/10 rounded-[3rem] p-12 md:p-20 text-center relative overflow-hidden">
              <div className="absolute top-0 right-0 w-64 h-64 bg-cyan-500/10 blur-[100px] -translate-y-1/2 translate-x-1/2"></div>
              <h2 className="text-5xl md:text-6xl font-bold mb-8 relative z-10">
                Join the Future <br /> of <span className="text-gradient-cyan">Intelligent Learning</span>
              </h2>
              <div className="flex flex-col sm:flex-row justify-center gap-6 relative z-10">
                <Link href="/start" className="bg-white text-black font-bold px-10 py-5 rounded-full text-lg hover:bg-gray-200 ...">
                  Open Your Planner
                </Link>
                <Link href="/start" className="bg-transparent border border-white/20 font-bold px-10 py-5 rounded-full text-lg hover:bg-white/5 ...">
                  Talk to AI Tutor
                </Link>
              </div>
            </div>
          </div>
        </section>
```

---

## Footer

```javascript
        <Footer />
```

Renders the Footer component from `components/Home/Footer.jsx`.

---

## Summary

The landing page is a comprehensive marketing page that:
1. **Attracts**: Hero with animated 3D sphere
2. **Explains**: Features and process steps
3. **Convinces**: Stats and testimonials
4. **Convert**: Pricing and CTAs

Key animation techniques:
- **Intersection Observer**: Trigger animations on scroll
- **Framer Motion**: Smooth page transitions
- **Staggered animations**: Word-by-word text reveal

The page follows a classic SaaS landing page structure with modern design tokens and glass-morphism effects.

---

*This file showcases the visual design language and user journey of PlanZio.*
