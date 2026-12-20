"use client";

import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import Link from "next/link";
import { useAppStore } from "@/lib/store";
import "./question.css";

const questions = [
  {
    id: 1,
    category: "LEARN",
    title: "What subject or skill are you currently studying?",
    subtitle: "Do you want to follow a course or self-study resources?",
    type: "text",
    name: "learningGoals",
    placeholder: "e.g., Python, Physics, Marketing...",
  },
  {
    id: 2,
    category: "DO",
    title: "What practical tasks or exercises do you want to complete?",
    subtitle: "Are these tied to assignments, coding challenges, or personal goals?",
    type: "text",
    name: "actionPlans",
    placeholder: "e.g., Complete 10 coding challenges, write 5 articles...",
  },
  {
    id: 3,
    category: "BUILD",
    title: "What project do you want to create?",
    subtitle: "Is it academic, technical, or creative?",
    type: "text",
    name: "buildingProjects",
    placeholder: "e.g., Build a web app, write a research paper...",
  },
  {
    id: 4,
    category: "FOCUS",
    title: "Select your current skill level",
    type: "select",
    name: "currentSkill",
    options: ["Beginner", "Intermediate", "Advanced", "Expert"],
  },
  {
    id: 5,
    category: "FOCUS",
    title: "What's your main focus area?",
    type: "select",
    name: "focusArea",
    options: ["Skills", "Knowledge", "Projects", "Business", "Personal Growth"],
  },
  {
    id: 6,
    category: "BUSINESS",
    title: "Do you have professional or personal responsibilities to track?",
    subtitle: "e.g., launching a side hustle, managing finances...",
    type: "text",
    name: "productivityGoals",
    placeholder: "Describe your business or personal goals...",
  },
  {
    id: 7,
    category: "TIMELINE",
    title: "How many hours per week can you dedicate?",
    subtitle: "Be realistic with your time commitment",
    type: "number",
    name: "timeAllocation",
    placeholder: "e.g., 10 hours per week",
  },
  {
    id: 8,
    category: "TIMELINE",
    title: "How many years should this plan cover?",
    type: "select",
    name: "duration",
    options: ["1", "2", "3", "5", "10"],
  },
  {
    id: 9,
    category: "PERSONAL",
    title: "What are your main strengths?",
    type: "text",
    name: "strengths",
    placeholder: "e.g., Quick learner, creative, organized...",
  },
  {
    id: 10,
    category: "PERSONAL",
    title: "What challenges do you face?",
    type: "text",
    name: "weaknesses",
    placeholder: "e.g., Time management, distractions, motivation...",
  },
];

export default function QuestionFlow() {
  const { setPlannerGenerated, aiConfig } = useAppStore();
  const [currentQ, setCurrentQ] = useState(0);
  const [formData, setFormData] = useState({
    field: "Technology",
    currentSkill: "Beginner",
    focusArea: "Skills",
    learningGoals: "",
    actionPlans: "",
    buildingProjects: "",
    productivityGoals: "",
    duration: "1",
    timeAllocation: "",
    interests: [],
    strengths: "",
    weaknesses: "",
  });
  const [loading, setLoading] = useState(false);
  const [loadingStatus, setLoadingStatus] = useState("");
  const [errors, setErrors] = useState({});

  const progress = ((currentQ + 1) / questions.length) * 100;
  const currentQuestion = questions[currentQ];

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    if (errors[name]) {
      setErrors((prev) => ({ ...prev, [name]: "" }));
    }
  };

  const validateCurrent = () => {
    const question = questions[currentQ];
    const value = formData[question.name];

    if (!value || (typeof value === "string" && !value.trim())) {
      setErrors({ [question.name]: "This field is required" });
      return false;
    }
    return true;
  };

  const handleNext = () => {
    if (!validateCurrent()) return;
    if (currentQ < questions.length - 1) {
      setCurrentQ(currentQ + 1);
    }
  };

  const handlePrev = () => {
    if (currentQ > 0) {
      setCurrentQ(currentQ - 1);
    }
  };

  const handleSubmit = async () => {
    if (!validateCurrent()) return;

    setLoading(true);
    setLoadingStatus("📋 Preparing your answers...");
    console.log("🚀 Submitting form data...");
    console.log("📋 Form data:", formData);
    
    try {
      setLoadingStatus("📡 Sending to AI engine... (This may take 2-5 minutes)");
      console.log("📡 Sending request to /api/generate-planner...");
      
      const res = await fetch("/api/generate-planner", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...formData, aiConfig }),
      });

      console.log("📊 Response status:", res.status);
      console.log("📊 Response ok:", res.ok);

      if (res.ok) {
        setLoadingStatus("🎯 AI is analyzing your goals...");
        const data = await res.json();
        console.log("✅ Planner generated successfully:", data);
        setPlannerGenerated(true);
        setLoadingStatus("✅ Planner created! Redirecting...");
        console.log("⏳ Redirecting to planner in 2 seconds...");
        setTimeout(() => {
          console.log("🔄 Redirecting now...");
          window.location.href = "/planner";
        }, 2000);
      } else {
        const error = await res.json();
        console.error("❌ API Error:", error);
        const errorMsg = error.error || "Failed to generate planner";
        setLoadingStatus(`❌ Error: ${errorMsg}`);
        alert(`Error: ${errorMsg}`);
        setLoading(false);
        setLoadingStatus("");
      }
    } catch (error) {
      console.error("❌ Fetch Error:", error);
      setLoadingStatus(`❌ Connection Error: ${error.message}`);
      alert("Error: " + error.message);
      setLoading(false);
    }
  };

  return (
    <div className="question-flow">
      {/* Background gradient */}
      <div className="question-bg"></div>

      {/* Progress bar */}
      <motion.div
        className="progress-bar"
        initial={{ scaleX: 0 }}
        animate={{ scaleX: progress / 100 }}
        transition={{ duration: 0.5 }}
      ></motion.div>

      <div className="question-container">
        {/* Header */}
        <motion.div
          className="question-header"
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
        >
          <Link href="/" className="logo-link">
            ← Back to Home
          </Link>
          <div className="progress-info">
            <span className="current-q">Q{currentQ + 1}</span>
            <span className="total-q">/ {questions.length}</span>
          </div>
        </motion.div>

        {/* Question Card */}
        <AnimatePresence mode="wait">
          <motion.div
            key={currentQ}
            className="question-card glass-card"
            initial={{ opacity: 0, x: 50 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -50 }}
            transition={{ duration: 0.4 }}
          >
            {/* Category badge */}
            <motion.div
              className="category-badge"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.2 }}
            >
              {currentQuestion.category}
            </motion.div>

            {/* Question title */}
            <motion.h2
              className="question-title"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.3 }}
            >
              {currentQuestion.title}
            </motion.h2>

            {/* Question subtitle */}
            {currentQuestion.subtitle && (
              <motion.p
                className="question-subtitle"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.4 }}
              >
                {currentQuestion.subtitle}
              </motion.p>
            )}

            {/* Input field */}
            <motion.div
              className="input-wrapper"
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: 0.5 }}
            >
              {currentQuestion.type === "text" || currentQuestion.type === "number" ? (
                <input
                  type={currentQuestion.type}
                  name={currentQuestion.name}
                  value={formData[currentQuestion.name]}
                  onChange={handleChange}
                  placeholder={currentQuestion.placeholder}
                  className={`question-input ${errors[currentQuestion.name] ? "error" : ""}`}
                  autoFocus
                />
              ) : (
                <select
                  name={currentQuestion.name}
                  value={formData[currentQuestion.name]}
                  onChange={handleChange}
                  className={`question-select ${errors[currentQuestion.name] ? "error" : ""}`}
                >
                  <option value="">Select an option...</option>
                  {currentQuestion.options.map((opt) => (
                    <option key={opt} value={opt}>
                      {opt}
                    </option>
                  ))}
                </select>
              )}
              {errors[currentQuestion.name] && (
                <motion.p
                  className="error-message"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                >
                  {errors[currentQuestion.name]}
                </motion.p>
              )}
            </motion.div>

            {/* Buttons */}
            <motion.div
              className="button-group"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.6 }}
            >
              <button
                onClick={handlePrev}
                disabled={currentQ === 0}
                className="btn btn-secondary"
              >
                ← Previous
              </button>

              {currentQ === questions.length - 1 ? (
                <button
                  onClick={handleSubmit}
                  disabled={loading}
                  className="btn btn-primary"
                >
                  {loading ? "⏳ Generating..." : "Create My Planner"}
                </button>
              ) : (
                <button onClick={handleNext} className="btn btn-primary">
                  Next →
                </button>
              )}
            </motion.div>
          </motion.div>
        </AnimatePresence>

        {/* Loading overlay */}
        <AnimatePresence>
          {loading && (
            <motion.div
              className="loading-overlay"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
            >
              <motion.div
                className="loading-content"
                initial={{ scale: 0.8, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                transition={{ delay: 0.2 }}
              >
                <div className="spinner"></div>
                <h3>Creating Your Personalized Planner...</h3>
                <p>{loadingStatus || "AI is analyzing your goals and generating your custom schedule"}</p>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
