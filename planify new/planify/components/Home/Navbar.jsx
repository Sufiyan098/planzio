"use client";

import React from "react";
import Link from "next/link";
import { HiMenu, HiX } from "react-icons/hi";
import { useState, useEffect, useRef } from "react";



const navLinks = [
  { href: "/", label: "Home" },
  { href: "/planner", label: "Planner & Chat", highlight: true },
  { href: "/question", label: "Get Started" },
  { href: "/about", label: "About" },
];

const Navbar = () => {
    const [isMenuOpen, setIsMenuOpen] = useState(false);
    
  return (
    <nav className="glass-nav px-6 md:px-10 py-4">
      <div className="max-w-6xl mx-auto flex items-center justify-between gap-6">
        {/* Logo */}
        <div className="flex items-center gap-3">
          <img
            src="/images/logo-dark.png"
            alt="Planify Logo"
            className="w-45"
          />
        </div>

        {/* Desktop Menu */}
        <ul className="hidden lg:flex items-center gap-8 bg-white/5 rounded-[30px] backdrop-blur-lg px-8 py-4 border border-white/10">
          {navLinks.map(({ href, label }) => (
            <li key={href}>
              <Link
                href={href}
                className="font-manrope text-white hover:text-gray-200 transition-colors duration-300"
              >
                {label}
              </Link>
            </li>
          ))}
        </ul>

        {/* Hamburger & Get Started */}
        <div className="flex items-center gap-4">
          <Link
            href="/planner"
            className="primary-btn hidden lg:block bg-gradient-to-r from-[#22d3ee] via-[#15399a] to-[#a93e17] font-semibold px-6 py-3 rounded-[100px]"
          >
            Open Suite
          </Link>

          {/* Hamburger Button */}
          <button
            className="lg:hidden text-white text-3xl"
            onClick={() => setIsMenuOpen(true)}
          >
            <HiMenu />
          </button>
        </div>
      </div>

      {/* Mobile Drawer */}
      <div
        className={`fixed inset-0 z-40 flex transition-opacity duration-300 ${
          isMenuOpen ? "opacity-100" : "opacity-0 pointer-events-none"
        }`}
      >
        {/* Overlay */}
        <div
          className="absolute inset-0 bg-black/50"
          onClick={() => setIsMenuOpen(false)}
        ></div>

        {/* Drawer Panel */}
        <div
          className={`ml-auto h-full w-72 bg-[#111111] backdrop-blur-md shadow-lg p-6 flex flex-col transform transition-transform duration-300 ${
            isMenuOpen ? "translate-x-0" : "translate-x-full"
          }`}
        >
          <div className="flex items-center justify-between mb-8">
            <span className="text-xl font-semibold text-white font-manrope">
              MENU
            </span>
            <button
              className="text-white text-3xl"
              onClick={() => setIsMenuOpen(false)}
            >
              <HiX />
            </button>
          </div>

          <ul className="flex flex-col gap-6">
            {navLinks.map(({ href, label }) => (
              <li key={href}>
                <Link
                  href={href}
                  className="text-white font-manrope text-lg hover:text-gray-200 transition-colors duration-300"
                  onClick={() => setIsMenuOpen(false)}
                >
                  {label}
                </Link>
              </li>
            ))}
          </ul>

          <Link
            href="/start"
            className="mt-auto bg-gradient-to-r from-[#A93E17] via-[#15399A] to-[#A93E17] text-white text-center py-3 rounded-lg font-manrope"
          >
            Get Started
          </Link>
        </div>
      </div>
    </nav>
  );
};

export default Navbar;
