"use client";
import { useState, useEffect, useRef } from "react";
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

export default function Home() {
  const ref = useRef(null);
  const isInView = useInView(ref, { once: false });

  const text = `Transform your study habits with PlanZio. Our AI-driven ecosystem doesn't just manage your schedule; it understands your curriculum, identifies your weak points, and builds a personalized path to mastery.`;

  const stats = [
    {
      title: "Knowledge Units",
      number: "1M+",
      iconSrc: "/images/icon-about-item-1.svg",
    },
    {
      title: "Active Learners",
      number: "25K+",
      iconSrc: "/images/icon-about-item-2.svg",
    },
    {
      title: "AI Interactions",
      number: "500K+",
      iconSrc: "/images/icon-about-item-3.svg",
    },
    {
      title: "Hours Optimized",
      number: "1M+",
      iconSrc: "/images/icon-about-item-4.svg",
    },
  ];

  const pricingPlans = [
    {
      name: "Free Tier",
      price: "$0",
      description: "Perfect for students getting started with AI-assisted learning.",
      features: [
        "Up to 3 Document Uploads",
        "Basic AI Tutor Access",
        "Standard Study Planner",
        "Community Support",
        "Limited Quiz Generation"
      ],
      cta: "Get Started",
      highlight: false,
      link: "/start"
    },
    {
      name: "Pro Learner",
      price: "$12",
      period: "/month",
      description: "Unlock the full power of advanced RAG and personalized planning.",
      features: [
        "Unlimited Document Uploads",
        "Advanced AI Tutor (GPT-4o/Claude)",
        "Custom Study Heatmaps",
        "Priority AI Processing",
        "Unlimited AI Quiz Generation",
        "Sync across all devices"
      ],
      cta: "Go Pro",
      highlight: true,
      link: "/start"
    },
    {
      name: "Academic Excellence",
      price: "$29",
      period: "/month",
      description: "For serious scholars and researchers needing deep analysis.",
      features: [
        "Everything in Pro Learner",
        "Long-context Document Analysis",
        "Cross-document Synthesis",
        "Dedicated Academic Coach AI",
        "Early access to new features",
        "One-on-one Strategy Support"
      ],
      cta: "Choose Excellence",
      highlight: false,
      link: "/start"
    }
  ];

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
      <p
        ref={ref}
        className="text-4xl md:text-5xl leading-tight font-light text-center mb-5 text-white/90"
      >
        {text.split(" ").map((word, index) => (
          <motion.span key={index} custom={index} animate={controls}>
            {word}{" "}
          </motion.span>
        ))}
      </p>
    );
  };

  return (
    <>
      <div className="bg-[#060606] text-white min-h-screen selection:bg-cyan-500/30">
        <Head>
          <title>PLANZIO AI - Smart Planning. Deeper Learning.</title>
          <meta
            name="viewport"
            content="width=device-width, initial-scale=1.0"
          />
        </Head>

        {/* Navbar */}
        <Navbar />

        {/* Hero Section */}
        <section className="relative pt-48 pb-32 overflow-hidden">
          {/* Background Glows */}
          <div className="absolute top-0 left-1/2 -translate-x-1/2 w-full h-full pointer-events-none">
            <div className="absolute top-[-15%] left-0 w-[45%] h-[45%] bg-cyan-500/10 rounded-full blur-[140px]"></div>
            <div className="absolute bottom-[15%] right-[-5%] w-[40%] h-[40%] bg-[#A93E17]/10 rounded-full blur-[140px]"></div>
          </div>

          <div className="max-w-7xl mx-auto px-5 grid lg:grid-cols-2 gap-12 items-center">
            <div className="text-left flex flex-col gap-8">
              {/* Badge */}
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6 }}
                className="inline-flex items-center gap-3 bg-white/5 border border-white/10 rounded-full px-4 py-2 mb-2 backdrop-blur-md w-fit"
              >
                <span className="w-2 h-2 bg-cyan-400 rounded-full animate-pulse"></span>
                <span className="text-sm font-medium text-gray-300 tracking-wide">
                  Now with GPT-4o Powered Tutor
                </span>
              </motion.div>

              <motion.h1
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.8 }}
                className="text-6xl md:text-8xl font-bold leading-[1.1] tracking-tight"
              >
                Study Smarter, <br />
                <span className="text-gradient-cyan">Not Longer.</span>
              </motion.h1>

              <motion.p
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 0.3, duration: 0.8 }}
                className="text-xl text-gray-400 max-w-xl leading-relaxed"
              >
                The only platform that seamlessly bridges the gap between organizing your work and actually mastering the content. Let AI build your schedule while you focus on what matters.
              </motion.p>

              <div className="hero-cta-group pt-4">
                <Link
                  href="/start"
                  className="primary-btn bg-gradient-to-r from-[#22d3ee] via-[#15399A] to-[#A93E17] font-bold px-10 py-5 rounded-full text-lg flex items-center gap-3 shadow-lg shadow-cyan-500/20 hover:scale-105 transition-all"
                >
                  <i className="fas fa-calendar-check"></i>
                  Start Planning Now
                </Link>
                <Link
                  href="/about"
                  className="btn-glass px-10 py-5 text-lg border border-white/10 rounded-full hover:bg-white/5 transition-all"
                >
                  Learn How it Works
                </Link>
              </div>

              <div className="flex items-center gap-6 mt-4">
                <div className="flex -space-x-3">
                  {[1, 2, 3, 4].map(i => (
                    <div key={i} className="w-10 h-10 rounded-full border-2 border-[#060606] bg-gray-800 flex items-center justify-center overflow-hidden">
                       <i className="fas fa-user text-xs text-gray-500"></i>
                    </div>
                  ))}
                </div>
                <p className="text-sm text-gray-500">
                  <span className="text-white font-semibold">2,500+</span> students joined this week
                </p>
              </div>
            </div>

            <motion.div
              initial={{ opacity: 0, scale: 0.85 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 1 }}
              className="hero-sphere relative"
            >
              <div className="absolute inset-0 bg-gradient-to-tr from-cyan-500/20 to-transparent rounded-full blur-3xl pulse-glow"></div>
              <div className="rounded-full overflow-hidden scale-110">
                <SphereCanvas scale={1.2} />
              </div>
            </motion.div>
          </div>

          <div className="mt-32">
            <h4 className="text-center text-sm uppercase tracking-widest text-gray-600 mb-8">
              Empowering Students From
            </h4>
            <Marquee />
          </div>
        </section>

        {/* Core Value Proposition */}
        <section className="py-24" id="features">
          <div className="max-w-6xl mx-auto px-5">
            <div className="text-center mb-20">
              <DividerBtn label="Why PlanZio?" />
              <h2 className="text-5xl md:text-6xl font-bold mt-8">Your Academic Command Center</h2>
              <p className="text-gray-400 max-w-2xl mx-auto mt-6 text-lg">
                Stop jumping between calendar apps, notes, and chat assistants. PlanZio brings everything into a single, unified workflow.
              </p>
            </div>

            <div className="grid lg:grid-cols-3 gap-8">
              {[
                {
                  title: "Document-Grounded AI",
                  desc: "Upload your syllabus, lecture notes, or textbooks. Our AI doesn't just give general advice—it answers based on YOUR specific materials.",
                  icon: "fa-file-shield",
                  color: "cyan"
                },
                {
                  title: "Dynamic Smart Planner",
                  desc: "When life happens, PlanZio adjusts. Our planner automatically reshuffles your tasks based on priority and upcoming deadlines.",
                  icon: "fa-calendar-day",
                  color: "orange"
                },
                {
                  title: "Context-Aware Tutoring",
                  desc: "Start a study session, and the AI knows exactly what you've been working on in the planner. No more repeating yourself.",
                  icon: "fa-brain",
                  color: "purple"
                }
              ].map((feature, i) => (
                <div key={i} className="glass-card p-10 rounded-3xl border border-white/10 hover:border-white/20 transition-all group">
                  <div className="w-16 h-16 rounded-2xl bg-white/5 flex items-center justify-center mb-8 group-hover:bg-cyan-500/10 transition-colors">
                    <i className={`fas ${feature.icon} text-2xl text-cyan-400`}></i>
                  </div>
                  <h3 className="text-2xl font-bold mb-4">{feature.title}</h3>
                  <p className="text-gray-400 leading-relaxed text-lg">{feature.desc}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* How it Works Step-by-Step */}
        <section className="py-24 bg-white/[0.02]">
          <div className="max-w-6xl mx-auto px-5">
            <div className="flex flex-col md:flex-row items-end justify-between mb-16 gap-6">
              <div className="max-w-2xl">
                <DividerBtn label="The Process" />
                <h2 className="text-5xl font-bold mt-6">From Overwhelmed to Organized in Minutes</h2>
              </div>
              <Link href="/planner" className="text-cyan-400 font-semibold hover:underline flex items-center gap-2 mb-2">
                Get Started Now <i className="fas fa-arrow-right text-sm"></i>
              </Link>
            </div>

            <div className="grid md:grid-cols-4 gap-4">
               {[
                 { step: "01", title: "Ingest", desc: "Upload your PDFs, slides, or links." },
                 { step: "02", title: "Analyze", desc: "AI identifies key concepts and topics." },
                 { step: "03", title: "Plan", desc: "Auto-generate a schedule that fits." },
                 { step: "04", title: "Master", desc: "Interactive chat with cited answers." }
               ].map((item, i) => (
                 <div key={i} className="relative p-8 glass-card border border-white/5 rounded-2xl overflow-hidden group">
                   <div className="text-5xl font-black text-white/5 absolute -top-2 -right-2 group-hover:text-cyan-500/10 transition-colors">
                     {item.step}
                   </div>
                   <h4 className="text-xl font-bold mb-3 mt-4 text-cyan-400">{item.title}</h4>
                   <p className="text-gray-400 text-sm leading-relaxed">{item.desc}</p>
                 </div>
               ))}
            </div>
          </div>
        </section>

        {/* Stats Section */}
        <section className="py-32 relative overflow-hidden">
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-full h-full bg-cyan-500/5 blur-[120px] rounded-full pointer-events-none"></div>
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

        {/* Pricing Section */}
        <section className="py-24 px-5" id="pricing">
          <div className="max-w-6xl mx-auto">
            <div className="text-center mb-20">
              <DividerBtn label="Pricing" />
              <h2 className="text-5xl font-bold mt-8 mb-6">Invest in Your Education</h2>
              <p className="text-gray-400 max-w-xl mx-auto">
                Transparent pricing that scales with your needs. Start for free and upgrade as you grow.
              </p>
            </div>

            <div className="grid md:grid-cols-3 gap-8">
              {pricingPlans.map((plan, i) => (
                <div 
                  key={i} 
                  className={`relative p-10 rounded-[2rem] border transition-all duration-300 ${
                    plan.highlight 
                      ? "bg-gradient-to-b from-white/10 to-white/5 border-cyan-500/50 scale-105 z-10 shadow-2xl shadow-cyan-500/10" 
                      : "bg-white/5 border-white/10 hover:border-white/20"
                  }`}
                >
                  {plan.highlight && (
                    <div className="absolute -top-4 left-1/2 -translate-x-1/2 bg-cyan-500 text-black text-xs font-bold px-4 py-1.5 rounded-full uppercase tracking-widest">
                      Most Popular
                    </div>
                  )}
                  <div className="mb-8">
                    <h3 className="text-xl font-bold mb-2">{plan.name}</h3>
                    <div className="flex items-baseline gap-1">
                      <span className="text-5xl font-bold">{plan.price}</span>
                      {plan.period && <span className="text-gray-400">{plan.period}</span>}
                    </div>
                    <p className="text-gray-400 text-sm mt-4 leading-relaxed">{plan.description}</p>
                  </div>

                  <ul className="space-y-4 mb-10">
                    {plan.features.map((feature, j) => (
                      <li key={j} className="flex items-start gap-3 text-sm text-gray-300">
                        <i className="fas fa-check-circle text-cyan-400 mt-1"></i>
                        {feature}
                      </li>
                    ))}
                  </ul>

                  <Link
                    href={plan.link}
                    className={`block text-center py-4 rounded-full font-bold transition-all ${
                      plan.highlight
                        ? "bg-gradient-to-r from-cyan-500 to-blue-600 text-white hover:shadow-lg hover:shadow-cyan-500/30"
                        : "bg-white/10 text-white hover:bg-white/20"
                    }`}
                  >
                    {plan.cta}
                  </Link>
                </div>
              ))}
            </div>
            
            <p className="text-center text-gray-500 mt-12 text-sm">
              All plans include basic cloud sync and data encryption. Need a custom plan for your school? <Link href="/about" className="text-cyan-400 hover:underline">Contact us</Link>.
            </p>
          </div>
        </section>

        {/* CTA Final */}
        <section className="py-32">
          <div className="max-w-5xl mx-auto px-5">
            <div className="bg-gradient-to-br from-[#15399A]/20 to-[#A93E17]/20 border border-white/10 rounded-[3rem] p-12 md:p-20 text-center relative overflow-hidden">
               <div className="absolute top-0 right-0 w-64 h-64 bg-cyan-500/10 blur-[100px] -translate-y-1/2 translate-x-1/2"></div>
               <h2 className="text-5xl md:text-6xl font-bold mb-8 relative z-10">
                 Join the Future <br /> of <span className="text-gradient-cyan">Intelligent Learning</span>
               </h2>
               <p className="text-gray-400 text-lg mb-10 max-w-2xl mx-auto relative z-10">
                 Don't let your study materials stay dormant. Turn them into active knowledge with PlanZio's AI-powered suite today.
               </p>
               <div className="flex flex-col sm:flex-row justify-center gap-6 relative z-10">
                 <Link
                    href="/start"
                    className="bg-white text-black font-bold px-10 py-5 rounded-full text-lg hover:bg-gray-200 transition-all"
                 >
                   Open Your Planner
                 </Link>
                 <Link
                    href="/start"
                    className="bg-transparent border border-white/20 font-bold px-10 py-5 rounded-full text-lg hover:bg-white/5 transition-all"
                 >
                   Talk to AI Tutor
                 </Link>
               </div>
            </div>
          </div>
        </section>

        {/* Footer */}
        <Footer />
      </div>
    </>
  );
}
