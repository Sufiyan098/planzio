"use client";
import { useState, useEffect, useCallback, useMemo, useRef } from "react";
import Notes from "../ui/Notes";
import {
  DEFAULT_CURRICULUM,
  DEFAULT_WEEK_RHYTHM,
  moduleForWeek,
} from "@/lib/defaultPlanner";

const LS_KEY = "bmi_5y_planner_state_v1";

// Memoize helpers
const isoDate = (d) => {
  if (!d) return "";
  const dt = new Date(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()));
  return dt.toISOString().slice(0, 10);
};

const hashId = (str) => {
  let h = 2166136261;
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i);
    h += (h << 1) + (h << 4) + (h << 7) + (h << 8) + (h >>> 0);
  }
  return (h >>> 0).toString(36);
};

export default function TaskList({ selectedDate, onProgressUpdate, weekRhythm, curriculum, formData }) {
  const WEEK_RHYTHM = weekRhythm || DEFAULT_WEEK_RHYTHM;
  const CURRICULUM = curriculum || DEFAULT_CURRICULUM;
  const [tasks, setTasks] = useState([]);
  const [completedTasks, setCompletedTasks] = useState({});

  // Load from localStorage
  useEffect(() => {
    try {
      const raw = localStorage.getItem(LS_KEY);
      const parsed = raw ? JSON.parse(raw) : { done: {} };
      setCompletedTasks(parsed.done || {});
    } catch {
      setCompletedTasks({});
    }
  }, []);

  // Save to localStorage
  const saveState = useCallback((done) => {
    localStorage.setItem(LS_KEY, JSON.stringify({ done }));
  }, []);

  // Toggle task
  const handleTaskToggle = useCallback((taskId, isCompleted) => {
    if (!selectedDate) return;
    const key = isoDate(selectedDate);

    setCompletedTasks((prev) => {
      const prevDay = prev[key] || {};
      if (prevDay[taskId] === isCompleted) return prev; // prevent unnecessary update
      const newDone = { ...prev, [key]: { ...prevDay, [taskId]: isCompleted } };
      saveState(newDone);
      return newDone;
    });
  }, [selectedDate, saveState]);

  // Complete all tasks
  const handleCompleteAll = useCallback(() => {
    if (!selectedDate) return;
    const key = isoDate(selectedDate);
    setCompletedTasks((prev) => {
      const newCompleted = { ...prev, [key]: {} };
      tasks.forEach((task) => (newCompleted[key][task.id] = true));
      saveState(newCompleted);
      return newCompleted;
    });
  }, [selectedDate, tasks, saveState]);

  // Clear all checks
  const handleClearChecks = useCallback(() => {
    if (!selectedDate) return;
    const key = isoDate(selectedDate);
    setCompletedTasks((prev) => {
      const newCompleted = { ...prev };
      delete newCompleted[key];
      saveState(newCompleted);
      return newCompleted;
    });
  }, [selectedDate, saveState]);

  // Check if task is completed
  const isTaskCompleted = useCallback((taskId) => {
    if (!selectedDate) return false;
    const key = isoDate(selectedDate);
    return completedTasks[key]?.[taskId] || false;
  }, [selectedDate, completedTasks]);

  // Keep a ref to onProgressUpdate to avoid dependency issues
  const onProgressUpdateRef = useRef(onProgressUpdate);
  
  useEffect(() => {
    onProgressUpdateRef.current = onProgressUpdate;
  }, [onProgressUpdate]);

  // Generate tasks for the selected day - memoized with useMemo
  const generatedTasks = useMemo(() => {
    if (!selectedDate) return [];

    const buildTasksForDay = (date) => {
      const START_DATE = new Date();
      START_DATE.setHours(0, 0, 0, 0);
      const MS_DAY = 24 * 60 * 60 * 1000;

      const track = WEEK_RHYTHM[date.getDay()];
      const weekIndex = Math.floor((date - START_DATE) / MS_DAY / 7);
      const modules = Array.isArray(CURRICULUM[track]) ? CURRICULUM[track] : [];
      const mA = moduleForWeek(modules, weekIndex) || "Focus block";
      const mB = moduleForWeek(modules, weekIndex + 1) || "Implementation";

      // Personalized task generation based on formData
      const learningGoal = formData?.learningGoals || "your learning goal";
      const buildingProject = formData?.buildingProjects || "your project";
      const actionPlan = formData?.actionPlans || "practice tasks";
      const skillLevel = formData?.currentSkill || "Intermediate";
      const focusArea = formData?.focusArea || "Skills";
      const timeAllocation = formData?.timeAllocation || "10";
      const strengths = formData?.strengths || "your strengths";
      const weaknesses = formData?.weaknesses || "areas to improve";

      // Customize LEARN task based on user's learning goals and skill level
      let learn = `LEARN: ${mA}`;
      if (formData?.learningGoals) {
        const goalPrefix = `Study: ${learningGoal}`;
        if (skillLevel === "Beginner") {
          learn = `${goalPrefix} - Fundamentals of ${mA}`;
        } else if (skillLevel === "Intermediate") {
          learn = `${goalPrefix} - Advanced concepts in ${mA}`;
        } else if (skillLevel === "Advanced" || skillLevel === "Expert") {
          learn = `${goalPrefix} - Master ${mA} with real-world applications`;
        }
      }

      // Customize BUILD task based on user's building projects
      let build = `BUILD: ${mB}`;
      if (formData?.buildingProjects) {
        if (focusArea === "Projects" || focusArea === "Business") {
          build = `BUILD: Work on ${buildingProject} - ${mB}`;
        } else if (focusArea === "Skills") {
          build = `BUILD: Practice ${mB} - Apply to real scenarios`;
        } else if (focusArea === "Knowledge") {
          build = `BUILD: Research and document ${mB}`;
        }
      }

      // Customize DO task based on user's action plans
      let doTask = `DO: ${mB}`;
      if (formData?.actionPlans) {
        doTask = `DO: ${actionPlan} - ${mB}`;
      }

      // Customize BUSINESS task based on focus area
      let biz = `REVIEW: Reflect on progress and plan next week`;
      if (focusArea === "Business" && formData?.productivityGoals) {
        biz = `BUSINESS: ${formData.productivityGoals.split(',')[0] || 'Work on business goals'}`;
      } else if (focusArea === "Skills") {
        const skillFocus = formData?.learningGoals?.split(',')[0] || "your skill";
        biz = `PRACTICE: Apply ${skillFocus} in practical exercises`;
      } else if (focusArea === "Projects") {
        const projectFocus = formData?.buildingProjects?.split(',')[0] || "your project";
        biz = `PROJECT: Make progress on ${projectFocus}`;
      } else if (focusArea === "Personal Growth") {
        biz = `GROWTH: Work on personal development goals`;
      } else if (focusArea === "Knowledge") {
        biz = `LEARN: Deepen understanding of ${learningGoal.split(',')[0] || 'topics'}`;
      }

      const idBase = isoDate(date);
      return [learn, doTask, build, biz].map((t, i) => ({
        id: hashId(idBase + ":" + i + ":" + t),
        text: t,
        type: "generated",
      }));
    };

    return buildTasksForDay(selectedDate);
  }, [selectedDate, WEEK_RHYTHM, CURRICULUM, formData]);

  // Use only generated tasks (exactly 4 per day)
  useEffect(() => {
    setTasks(generatedTasks);
  }, [selectedDate, generatedTasks]);

  // Update overall progress
  useEffect(() => {
    if (!onProgressUpdateRef.current) return;

    const calculateProgress = () => {
      const YEARS = formData?.duration ? parseInt(formData.duration) : 1;
      const MS_DAY = 24 * 60 * 60 * 1000;
      const START_DATE = new Date();
      START_DATE.setHours(0, 0, 0, 0);
      const end = new Date(START_DATE);
      end.setDate(end.getDate() + YEARS * 365);
      const totalDays = Math.ceil((end - START_DATE) / MS_DAY);
      const baseTasks = totalDays * 4;

      let completed = 0;
      Object.values(completedTasks).forEach((day) => {
        completed += Object.values(day || {}).filter(Boolean).length;
      });

      const pct = Math.min(100, Math.round((completed / Math.max(1, baseTasks)) * 100));

      // Day progress is always based on exactly 4 tasks per day
      const dayProgress = {};
      Object.keys(completedTasks).forEach((dateKey) => {
        const total = 4;
        const doneCount = Object.values(completedTasks[dateKey] || {}).filter(Boolean).length;
        dayProgress[dateKey] = Math.min(100, Math.round((doneCount / Math.max(1, total)) * 100));
      });

      return { completed, percentage: pct, dayProgress };
    };

    onProgressUpdateRef.current(calculateProgress());
  }, [completedTasks, formData?.duration]);

  // Render
  if (!selectedDate) {
    return (
      <div className="card" style={{ marginTop: 16 }}>
        <div className="body">
          <p>Select a date to view tasks</p>
        </div>
      </div>
    );
  }

  return (
    <div className="card" style={{ marginTop: 16 }}>
      <div className="head">
        <h2 id="taskTitle">
          {selectedDate.toLocaleDateString("en-US", {
            weekday: "long",
            year: "numeric",
            month: "long",
            day: "numeric",
          })}
        </h2>
        <div className="row">
          <Notes date={selectedDate} />
          <button id="completeAll" className="btn" onClick={handleCompleteAll}>
            Complete all
          </button>
          <button id="clearChecks" className="btn ghost" onClick={handleClearChecks}>
            Clear
          </button>
        </div>
      </div>
      <div className="body">
        <div
          id="taskList"
          className="stack"
          style={{ display: "flex", flexDirection: "column", gap: 10 }}
        >
          {tasks.map((task) => {
            const isCompleted = isTaskCompleted(task.id);
            return (
              <div key={task.id} className={`task ${isCompleted ? "done" : ""}`}>
                <input
                  type="checkbox"
                  id={`task-${task.id}`}
                  checked={isCompleted}
                  onChange={(e) => handleTaskToggle(task.id, e.target.checked)}
                />
                <label htmlFor={`task-${task.id}`}>{task.text}</label>
              </div>
            );
          })}
          {tasks.length === 0 && <p>No tasks for this day</p>}
        </div>
        <small className="muted pt-3 block">
          {formData?.focusArea ? (
            <>
              Your focus: <span className="pill">{formData.focusArea}</span>
              <span className="pill">{formData.currentSkill}</span>
            </>
          ) : (
            <>
              Daily pillars: <span className="pill">LEARN</span>
              <span className="pill">DO</span> <span className="pill">BUILD</span>
              <span className="pill">REVIEW</span>
            </>
          )}
        </small>
      </div>
    </div>
  );
}
