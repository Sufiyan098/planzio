# app/question/page.jsx - Question Flow Analysis

## Overview
The Question Flow page is a 10-step onboarding wizard that collects user profile data to generate a personalized study plan. It uses a multi-step form with animated transitions.

---

## "use client" Directive

```javascript
"use client";

import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import Link from "next/link";
import { useAppStore } from "@/lib/store";
import "./question.css";
```

### Why Client-Side?
- Framer Motion animations
- State management with Zustand
- Form validation
- Navigation (window.location.href)

---

## Question Data Structure

```javascript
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
  // ... 9 more questions
];
```

### Question Fields Explained

| Field | Type | Purpose |
|-------|------|---------|
| **id** | number | Unique identifier |
| **category** | string | Label badge (LEARN, DO, BUILD, etc.) |
| **title** | string | Main question text |
| **subtitle** | string | Additional context |
| **type** | "text" \| "select" \| "number" | Input type |
| **name** | string | Form field key |
| **placeholder** | string | Input placeholder |

### All 10 Questions

| ID | Category | Title | Type | Name |
|----|----------|-------|------|------|
| 1 | LEARN | What subject or skill are you currently studying? | text | learningGoals |
| 2 | DO | What practical tasks or exercises do you want to complete? | text | actionPlans |
| 3 | BUILD | What project do you want to create? | text | buildingProjects |
| 4 | FOCUS | Select your current skill level | select | currentSkill |
| 5 | FOCUS | What's your main focus area? | select | focusArea |
| 6 | BUSINESS | Do you have professional or personal responsibilities? | text | productivityGoals |
| 7 | TIMELINE | How many hours per week can you dedicate? | number | timeAllocation |
| 8 | TIMELINE | How many years should this plan cover? | select | duration |
| 9 | PERSONAL | What are your main strengths? | text | strengths |
| 10 | PERSONAL | What challenges do you face? | text | weaknesses |

---

## Component State

```javascript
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
```

### State Variables

| Variable | Initial | Purpose |
|----------|---------|---------|
| **setPlannerGenerated** | from store | Mark planner as generated |
| **aiConfig** | from store | AI configuration |
| **currentQ** | 0 | Current question index (0-9) |
| **formData** | object | All form field values |
| **loading** | false | Submission loading state |
| **loadingStatus** | "" | Status message during submission |
| **errors** | {} | Validation error messages |

---

## Progress Calculation

```javascript
  const progress = ((currentQ + 1) / questions.length) * 100;
  const currentQuestion = questions[currentQ];
```

### Progress Formula
```
progress = (currentQ + 1) / totalQuestions * 100
         = (0 + 1) / 10 * 100 = 10% (first question)
         = (9 + 1) / 10 * 100 = 100% (last question)
```

---

## Event Handlers

### handleChange

```javascript
  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    if (errors[name]) {
      setErrors((prev) => ({ ...prev, [name]: "" }));
    }
  };
```

**Purpose**: Update form field and clear its error.

### validateCurrent

```javascript
  const validateCurrent = () => {
    const question = questions[currentQ];
    const value = formData[question.name];

    if (!value || (typeof value === "string" && !value.trim())) {
      setErrors({ [question.name]: "This field is required" });
      return false;
    }
    return true;
  };
```

**Purpose**: Validate current field is not empty.

### handleNext

```javascript
  const handleNext = () => {
    if (!validateCurrent()) return;
    if (currentQ < questions.length - 1) {
      setCurrentQ(currentQ + 1);
    }
  };
```

**Purpose**: Move to next question if current is valid.

### handlePrev

```javascript
  const handlePrev = () => {
    if (currentQ > 0) {
      setCurrentQ(currentQ - 1);
    }
  };
```

**Purpose**: Move to previous question.

---

## handleSubmit - AI Plan Generation

```javascript
  const handleSubmit = async () => {
    if (!validateCurrent()) return;

    setLoading(true);
    setLoadingStatus("📋 Preparing your answers...");
    
    try {
      setLoadingStatus("📡 Sending to AI engine... (This may take 2-5 minutes)");
      
      const res = await fetch("/api/generate-planner", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...formData, aiConfig }),
      });

      if (res.ok) {
        setLoadingStatus("🎯 AI is analyzing your goals...");
        const data = await res.json();
        setPlannerGenerated(true);
        setLoadingStatus("✅ Planner created! Redirecting...");
        setTimeout(() => {
          window.location.href = "/planner";
        }, 2000);
      } else {
        const error = await res.json();
        setLoadingStatus(`❌ Error: ${error.error || "Failed to generate planner"}`);
        alert(`Error: ${errorMsg}`);
        setLoading(false);
        setLoadingStatus("");
      }
    } catch (error) {
      setLoadingStatus(`❌ Connection Error: ${error.message}`);
      alert("Error: " + error.message);
      setLoading(false);
    }
  };
```

### Submission Flow

```
User clicks "Create My Planner"
        ↓
setLoading(true) + status update
        ↓
POST /api/generate-planner
        ↓
    ┌──────────────────────┐
    │   AI Processing     │
    │  (2-5 minutes)      │
    └──────────────────────┘
        ↓
    ┌─────────┬─────────┐
    │ res.ok  │ !res.ok │
    ↓         ↓         ↓
  Success   Error alert
    ↓
setPlannerGenerated(true)
    ↓
"✅ Planner created! Redirecting..."
    ↓
2 second delay
    ↓
window.location.href = "/planner"
```

---

## JSX Structure

### Background

```javascript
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
```

### Progress Bar Animation

| Property | Value | Effect |
|----------|-------|--------|
| **initial scaleX** | 0 | Start at 0% width |
| **animate scaleX** | progress / 100 | Grow to progress % |
| **duration** | 0.5s | Animation speed |
| **origin** | left | Expand from left |

---

### Question Container

```javascript
      <div className="question-container">
        {/* Header */}
        <motion.div className="question-header" ...>
          <Link href="/" className="logo-link">
            ← Back to Home
          </Link>
          <div className="progress-info">
            <span className="current-q">Q{currentQ + 1}</span>
            <span className="total-q">/ {questions.length}</span>
          </div>
        </motion.div>
```

### Question Card with AnimatePresence

```javascript
        <AnimatePresence mode="wait">
          <motion.div
            key={currentQ}
            className="question-card glass-card"
            initial={{ opacity: 0, x: 50 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -50 }}
            transition={{ duration: 0.4 }}
          >
```

#### Animation Modes

| Mode | Purpose |
|------|---------|
| **wait** | Wait for exit animation before entering |
| **key={currentQ}** | Remount component on question change |

#### Animation States

| State | opacity | x | Purpose |
|------|---------|---|--------|
| **initial** | 0 | 50 | Start off-screen right |
| **animate** | 1 | 0 | Slide to center |
| **exit** | 0 | -50 | Slide off-screen left |

---

### Question Content

```javascript
            {/* Category badge */}
            <motion.div className="category-badge" ...>
              {currentQuestion.category}
            </motion.div>

            {/* Question title */}
            <motion.h2 className="question-title" ...>
              {currentQuestion.title}
            </motion.h2>

            {/* Question subtitle */}
            {currentQuestion.subtitle && (
              <motion.p className="question-subtitle" ...>
                {currentQuestion.subtitle}
              </motion.p>
            )}
```

### Input Field

```javascript
            <motion.div className="input-wrapper" ...>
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
            </motion.div>
```

### Input Type Logic

```
currentQuestion.type === "text" || currentQuestion.type === "number"
        ↓
    ┌────┴────┐
    ↓         ↓
   text      select
   input     dropdown
```

---

### Navigation Buttons

```javascript
            <motion.div className="button-group" ...>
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
```

### Button Logic

| Condition | Button | Action |
|----------|--------|--------|
| First question (currentQ === 0) | ← Previous | Disabled |
| Not last question | Next → | handleNext() |
| Last question | Create My Planner | handleSubmit() |

---

### Loading Overlay

```javascript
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
                <p>{loadingStatus || "AI is analyzing..."}</p>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>
```

---

## CSS Classes (question.css)

### Background

```css
.question-bg {
  position: fixed;
  inset: 0;
  background: radial-gradient(circle at 25% 20%, rgba(34, 211, 238, 0.25) 0%, transparent 55%),
    radial-gradient(circle at 75% 80%, rgba(169, 62, 23, 0.25) 0%, transparent 60%);
  z-index: -1;
  pointer-events: none;
}
```

### Progress Bar

```css
.progress-bar {
  position: fixed;
  top: 0;
  left: 0;
  height: 4px;
  background: linear-gradient(90deg, #22d3ee, #15399a, #a93e17);
  z-index: 100;
  transform-origin: left;
}
```

### Question Card

```css
.question-card {
  position: relative;
  z-index: 10;
  border-radius: 32px;
  border: 1px solid rgba(255, 255, 255, 0.15);
  background: rgba(15, 15, 15, 0.75);
  padding: 56px 48px;
  box-shadow: 0 25px 50px rgba(0, 0, 0, 0.4);
  backdrop-filter: blur(24px);
}
```

---

## Summary

The Question Flow is a multi-step wizard that:

1. **Collects**: 10 pieces of user profile data
2. **Validates**: Each field before moving forward
3. **Submits**: Data to `/api/generate-planner`
4. **Handles**: Loading states and errors
5. **Redirects**: User to planner on success

### Key Features

| Feature | Implementation |
|--------|----------------|
| **Progress tracking** | Animated progress bar |
| **Smooth transitions** | Framer Motion AnimatePresence |
| **Field validation** | Required field checks |
| **Loading states** | Overlay with status messages |
| **Error handling** | Alert messages + reset |

### User Journey

```
Landing → Start → Question Flow → API → Planner
                ↓
         Answer 10 questions
                ↓
         Click "Create My Planner"
                ↓
         AI generates plan (2-5 min)
                ↓
         Redirect to /planner
```

---

*This file handles the critical onboarding flow that powers PlanZio's personalization engine.*
