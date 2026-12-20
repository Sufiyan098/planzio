"use client";

import Navbar from "@/components/Home/Navbar";
import Footer from "@/components/Home/Footer";
import DividerBtn from "@/components/ui/DividerBtn";
import { motion } from "framer-motion";
import Image from "next/image";

export default function About() {
  return (
    <div className="bg-[#060606] text-white min-h-screen">
      <Navbar />
      
      <main className="pt-32 pb-20">
        {/* Hero Section */}
        <section className="max-w-6xl mx-auto px-5 mb-24">
          <div className="text-center mb-16">
            <DividerBtn label="Our Mission" />
            <h1 className="text-5xl md:text-7xl font-bold mt-8 mb-6">
              Redefining the <span className="text-gradient-cyan">Future of Learning</span>
            </h1>
            <p className="text-xl text-gray-400 max-w-3xl mx-auto leading-relaxed">
              Planify was born from a simple observation: students spend more time organizing their studies than actually studying. We're here to change that with AI that understands your goals.
            </p>
          </div>

          <div className="grid md:grid-cols-2 gap-12 items-center">
            <div className="glass-card p-1 rounded-3xl overflow-hidden aspect-video relative">
              <div className="absolute inset-0 bg-gradient-to-br from-cyan-500/20 to-purple-500/20"></div>
              <div className="w-full h-full bg-[#111] flex items-center justify-center">
                 <i className="fas fa-play-circle text-6xl text-cyan-400/50"></i>
              </div>
            </div>
            <div className="space-y-6">
              <h2 className="text-3xl font-bold">Why Planify?</h2>
              <p className="text-gray-400">
                In a world of information overload, clarity is the ultimate advantage. Planify uses advanced RAG (Retrieval-Augmented Generation) technology to turn your static documents into interactive study companions.
              </p>
              <ul className="space-y-4">
                {[
                  "Personalized study paths based on your own materials.",
                  "Context-aware AI that remembers your progress.",
                  "Seamless integration between planning and execution.",
                  "Grounded answers with direct citations from your notes."
                ].map((item, i) => (
                  <li key={i} className="flex gap-3 items-start">
                    <span className="w-6 h-6 rounded-full bg-cyan-500/10 flex items-center justify-center flex-shrink-0 mt-1">
                      <i className="fas fa-check text-cyan-400 text-xs"></i>
                    </span>
                    <span className="text-gray-300">{item}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </section>

        {/* Values Section */}
        <section className="bg-white/5 py-24 mb-24">
          <div className="max-w-6xl mx-auto px-5">
            <div className="text-center mb-16">
              <h2 className="text-4xl font-bold mb-4">Core Values</h2>
              <p className="text-gray-400">The principles that guide every feature we build.</p>
            </div>
            <div className="grid md:grid-cols-3 gap-8">
              {[
                {
                  title: "User-Centric Design",
                  desc: "We focus on the student's journey, making complex workflows feel effortless.",
                  icon: "fa-user-focus"
                },
                {
                  title: "Privacy First",
                  desc: "Your documents and data are yours. We prioritize security and data integrity.",
                  icon: "fa-shield-halved"
                },
                {
                  title: "Continuous Innovation",
                  desc: "We're constantly pushing the boundaries of what AI can do for education.",
                  icon: "fa-lightbulb"
                }
              ].map((value, i) => (
                <div key={i} className="glass-card p-8 rounded-2xl border border-white/10 hover:border-cyan-500/30 transition-all duration-300">
                  <div className="w-14 h-14 rounded-xl bg-cyan-500/10 flex items-center justify-center mb-6">
                    <i className={`fas ${value.icon} text-cyan-400 text-2xl`}></i>
                  </div>
                  <h3 className="text-xl font-bold mb-4">{value.title}</h3>
                  <p className="text-gray-400 leading-relaxed">{value.desc}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Product Highlights */}
        <section className="max-w-6xl mx-auto px-5">
          <div className="text-center mb-16">
            <h2 className="text-4xl font-bold mb-4">Why this product is ready for real users</h2>
            <p className="text-gray-400">A polished experience, clear value, and a path toward app-store launch readiness.</p>
          </div>
          <div className="grid md:grid-cols-3 gap-8">
            {[
              {
                title: "Polished onboarding",
                desc: "Clear entry points, stronger messaging, and a simpler path from first visit to first study plan.",
                icon: "fa-rocket"
              },
              {
                title: "AI-powered workflow",
                desc: "The core experience combines notes, planning, tutoring, and task guidance in one place.",
                icon: "fa-brain"
              },
              {
                title: "Launch-ready structure",
                desc: "The app now has proper marketing copy, better metadata, and production-friendly deployment paths.",
                icon: "fa-sparkles"
              }
            ].map((item, i) => (
              <article key={i} className="glass-card p-8 rounded-2xl border border-white/10 hover:border-cyan-500/30 transition-all duration-300">
                <div className="w-14 h-14 rounded-xl bg-cyan-500/10 flex items-center justify-center mb-6">
                  <i className={`fas ${item.icon} text-cyan-400 text-2xl`}></i>
                </div>
                <h3 className="text-xl font-bold mb-4">{item.title}</h3>
                <p className="text-gray-400 leading-relaxed">{item.desc}</p>
              </article>
            ))}
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}
