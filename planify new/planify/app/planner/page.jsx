"use client";
import { useState, useCallback, useEffect } from "react";
import Header from "@/components/Layout/Header";
import Sidebar from "@/components/Layout/Sidebar";
import Calendar from "@/components/Planner/Calender";
import TaskList from "@/components/Planner/TaskList";
import Heatmap from "@/components/Planner/Heatmap";
import ChatLayout from "@/components/Chat/ChatLayout";

import "./planner.css";
import "../../styles/Themes/dark.css";
import "../../styles/Themes/light.css";
import "../../styles/Themes/ocean.css";
import "../../styles/Themes/forest.css";
import "../../styles/Themes/aurora.css";
import "../../styles/Themes/royal.css";
import "../../styles/Themes/cyber.css";
import StudyResources from "@/components/Planner/StudyResources";
import {
  DEFAULT_CURRICULUM,
  DEFAULT_FORM_DATA,
  DEFAULT_WEEK_RHYTHM,
  normalizePlanner,
} from "@/lib/defaultPlanner";

export default function Home() {
  const [selectedDate, setSelectedDate] = useState(new Date());
  const [progressData, setProgressData] = useState({
    completed: 0,
    percentage: 0,
    dayProgress: {},
  });
  const [weekRhythm, setWeekRhythm] = useState(DEFAULT_WEEK_RHYTHM);
  const [curriculum, setCurriculum] = useState(DEFAULT_CURRICULUM);
  const [loading, setLoading] = useState(true);
  const [summary, setSummary] = useState("");
  const [formData, setFormData] = useState(null);
  const [createdAt, setCreatedAt] = useState(null);
  const [activeView, setActiveView] = useState("planner"); // 'planner' or 'chat'
  const [plannerTheme, setPlannerTheme] = useState("dark");
  const changePlannerTheme = (newTheme) => {
    setPlannerTheme(newTheme);
    localStorage.setItem("planner_theme", newTheme);
  };

  useEffect(() => {
    const fetchPlanner = async () => {
      try {
        const res = await fetch("/api/fetch-planner");
        const data = await res.json();

        const savedPlan = normalizePlanner(data.weekRhythm, data.curriculum);
        if (savedPlan) {
          setWeekRhythm(savedPlan.weekRhythm);
          setCurriculum(savedPlan.curriculum);
          setSummary(data.summary || "");
          setFormData(data.formData || DEFAULT_FORM_DATA);
          setCreatedAt(data.createdAt || null);
        }
      } catch (error) {
        console.error("Error fetching planner:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchPlanner();

    // Load planner theme
    const savedPlannerTheme = localStorage.getItem("planner_theme") || "dark";
    setPlannerTheme(savedPlannerTheme);
  }, []);

  const handleProgressUpdate = useCallback((progress) => {
    setProgressData(progress);
  }, []);

  // If chat view is active, show chat with header for navigation
  if (activeView === "chat") {
    return (
      <div style={{ maxWidth: "100%", margin: 0, padding: 0 }}>
        <Header
          formData={formData}
          activeView={activeView}
          onViewChange={setActiveView}
        />
        <div style={{ height: "calc(100vh - 80px)" }}>
          <div className="theme-dark">
            <ChatLayout progress={progressData.percentage / 100} />
          </div>
        </div>
      </div>
    );
  }

  // Planner view
  return (
    <div className={`app theme-${plannerTheme}`}>
      <Header
        formData={formData}
        activeView={activeView}
        onViewChange={setActiveView}
        theme={plannerTheme}
        changeTheme={changePlannerTheme}
      />
      {loading ? (
        <div className="flex items-center justify-center h-screen">
          <div className="text-center">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-orange-500 mx-auto mb-4"></div>
            <p className="text-white">Loading your personalized planner...</p>
          </div>
        </div>
      ) : (
        <>
          {/* Personalized Plan Header */}
          {formData && (
            <div
              style={{
                margin: "16px 16px 0",
                padding: "16px 20px",
                background: "rgba(255,255,255,0.08)",
                borderRadius: "16px",
                border: "1px solid rgba(255,255,255,0.15)",
                backdropFilter: "blur(12px)",
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
                flexWrap: "wrap",
                gap: "12px",
              }}
            >
              <div
                style={{ display: "flex", alignItems: "center", gap: "12px" }}
              >
                <div
                  style={{
                    width: "40px",
                    height: "40px",
                    borderRadius: "12px",
                    background: "linear-gradient(135deg, #7c3aed, #a855f7)",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                  }}
                >
                  <svg
                    width="20"
                    height="20"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="white"
                    strokeWidth="2"
                  >
                    <path d="M12 2L2 7l10 5 10-5-10-5z"></path>
                    <path d="M2 17l10 5 10-5"></path>
                    <path d="M2 12l10 5 10-5"></path>
                  </svg>
                </div>
                <div>
                  <h3 style={{ margin: 0, fontSize: "16px", color: "white" }}>
                    Your Personalized Plan
                  </h3>
                  <p
                    style={{
                      margin: 0,
                      fontSize: "12px",
                      color: "rgba(255,255,255,0.6)",
                    }}
                  >
                    Based on your goals and skill level
                  </p>
                </div>
              </div>
              <div style={{ display: "flex", gap: "8px", flexWrap: "wrap" }}>
                <span
                  style={{
                    padding: "6px 14px",
                    borderRadius: "20px",
                    background: "linear-gradient(135deg, #7c3aed, #a855f7)",
                    color: "white",
                    fontSize: "12px",
                    fontWeight: 600,
                  }}
                >
                  {formData.focusArea}
                </span>
                <span
                  style={{
                    padding: "6px 14px",
                    borderRadius: "20px",
                    background: "rgba(255,255,255,0.1)",
                    border: "1px solid rgba(255,255,255,0.2)",
                    color: "white",
                    fontSize: "12px",
                    fontWeight: 500,
                  }}
                >
                  {formData.currentSkill}
                </span>
                <span
                  style={{
                    padding: "6px 14px",
                    borderRadius: "20px",
                    background: "rgba(255,255,255,0.1)",
                    border: "1px solid rgba(255,255,255,0.2)",
                    color: "white",
                    fontSize: "12px",
                    fontWeight: 500,
                  }}
                >
                  {formData.duration} year{formData.duration !== "1" ? "s" : ""}{" "}
                  plan
                </span>
              </div>
            </div>
          )}

          {summary && (
            <div className="bg-black/30 border border-white/10 rounded-lg p-4 mx-4 mt-4 mb-4">
              <p className="text-white/80 text-sm">{summary}</p>
            </div>
          )}
          <div className="grid">
            <div className="col">
              <Calendar
                selectedDate={selectedDate}
                onDateSelect={setSelectedDate}
                dayProgress={progressData.dayProgress}
                weekRhythm={weekRhythm}
                curriculum={curriculum}
                startDate={createdAt ? new Date(createdAt) : null}
              />
              <TaskList
                selectedDate={selectedDate}
                onProgressUpdate={handleProgressUpdate}
                weekRhythm={weekRhythm}
                curriculum={curriculum}
                formData={formData}
              />
            </div>
            <Sidebar progressData={progressData} formData={formData} />
            {/* <StudyResources /> */}
          </div>

          <Heatmap progressData={progressData} />
        </>
      )}
    </div>
  );
}
