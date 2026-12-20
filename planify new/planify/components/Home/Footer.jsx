"use client";

import Link from "next/link";
import Image from "next/image";

const Footer = () => {
  return (
    <footer className="bg-[#060606] border-t border-white/10 pt-20 pb-10">
      <div className="max-w-6xl mx-auto px-5">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-12 mb-16">
          <div className="col-span-1 md:col-span-1">
            <Link href="/" className="inline-block mb-6">
              <img
                src="/images/logo-dark.png"
                alt="Planify Logo"
                className="w-40"
              />
            </Link>
            <p className="text-gray-400 mb-8 leading-relaxed">
              Empowering learners with AI-driven precision. Planify unifies your study workflow, from document analysis to personalized scheduling.
            </p>
            <div className="flex gap-4">
              {[
                { label: "Twitter", href: "https://twitter.com", icon: "twitter" },
                { label: "LinkedIn", href: "https://linkedin.com", icon: "linkedin" },
                { label: "Instagram", href: "https://instagram.com", icon: "instagram" },
                { label: "GitHub", href: "https://github.com", icon: "github" },
              ].map((social, i) => (
                <a
                  key={i}
                  href={social.href}
                  target="_blank"
                  rel="noreferrer"
                  aria-label={social.label}
                  className="w-10 h-10 rounded-full bg-white/5 flex items-center justify-center hover:bg-cyan-500/20 hover:text-cyan-400 transition-all duration-300 border border-white/5"
                >
                  <i className={`fab fa-${social.icon}`}></i>
                </a>
              ))}
            </div>
          </div>

          <div>
            <h4 className="text-white font-semibold text-lg mb-6">Platform</h4>
            <ul className="space-y-4">
              {[
                { label: "AI Planner", href: "/planner" },
                { label: "AI Tutor", href: "/question" },
                { label: "Document Analysis", href: "/planner" },
                { label: "Smart Scheduling", href: "/planner" }
              ].map((item) => (
                <li key={item.label}>
                  <Link href={item.href} className="text-gray-400 hover:text-cyan-400 transition-colors duration-300">
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h4 className="text-white font-semibold text-lg mb-6">Company</h4>
            <ul className="space-y-4">
              {[
                { label: "About Us", href: "/about" },
                { label: "Features", href: "/#features" },
                { label: "Pricing", href: "/#pricing" },
                { label: "Privacy Policy", href: "/privacy" }
              ].map((item) => (
                <li key={item.label}>
                  <Link href={item.href} className="text-gray-400 hover:text-cyan-400 transition-colors duration-300">
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h4 className="text-white font-semibold text-lg mb-6">Stay Updated</h4>
            <p className="text-gray-400 mb-4 text-sm">Subscribe to get the latest updates on AI features.</p>
            <div className="relative">
              <input 
                type="email" 
                placeholder="Email address" 
                className="w-full bg-white/5 border border-white/10 rounded-full py-3 px-5 text-white focus:outline-none focus:border-cyan-500/50 transition-colors"
              />
              <button className="absolute right-1 top-1 bottom-1 px-4 bg-gradient-to-r from-cyan-500 to-blue-600 rounded-full text-sm font-semibold hover:opacity-90 transition-opacity">
                Join
              </button>
            </div>
          </div>
        </div>

        <div className="pt-8 border-t border-white/5 flex flex-col md:flex-row justify-between items-center gap-4">
          <p className="text-gray-500 text-sm">
            &copy; {new Date().getFullYear()} PLANIFY AI. All rights reserved.
          </p>
          <div className="flex gap-8">
            <Link href="/terms" className="text-gray-500 text-sm hover:text-white transition-colors">Terms of Service</Link>
            <Link href="/privacy" className="text-gray-500 text-sm hover:text-white transition-colors">Privacy Policy</Link>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
