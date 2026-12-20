"use client";
import { useState } from "react";
import StudyResources from "../Planner/StudyResources";
import GitHubProjects from "../Planner/GithubProfileShowcase";
import TimeToolsWidget from "../Planner/TimeToolsWidget";

export default function Sidebar({ progressData, formData }) {
  const [openAccordion, setOpenAccordion] = useState(null);

  const toggleAccordion = (id) => {
    setOpenAccordion(openAccordion === id ? null : id);
  };
  const { completed = 0, percentage = 0 } = progressData || {};
  const level = Math.floor(completed / 5) + 1;
  const streak = Math.min(7, Math.floor(completed / 3)); // Mock streak for now

  return (
    <div className="col">
      {/* Progress Card */}
      <div className="card" style={{
        background: 'linear-gradient(145deg, rgba(30, 30, 40, 0.9), rgba(20, 20, 25, 0.9))',
        border: '1px solid rgba(124, 58, 237, 0.2)',
        boxShadow: '0 8px 32px rgba(0, 0, 0, 0.3)'
      }}>
        <div className="head" style={{ borderBottom: '1px solid rgba(255,255,255,0.05)' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            <div style={{
              background: 'rgba(124, 58, 237, 0.1)',
              padding: '8px',
              borderRadius: '10px',
              color: '#a855f7'
            }}>
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M22 12h-4l-3 9L9 3l-3 9H2"></path>
              </svg>
            </div>
            <h2 style={{ fontSize: '16px', fontWeight: 600 }}>Mastery Stats</h2>
          </div>
          <div style={{
            background: 'linear-gradient(135deg, #7c3aed, #a855f7)',
            padding: '4px 10px',
            borderRadius: '20px',
            fontSize: '11px',
            fontWeight: 700,
            color: 'white'
          }}>
            LVL {level}
          </div>
        </div>
        <div className="body progress-wrap">
          <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px' }}>
            <span style={{ fontSize: '12px', color: 'rgba(255,255,255,0.6)' }}>Daily Streak</span>
            <span style={{ fontSize: '12px', color: '#fbbf24', fontWeight: 600 }}>🔥 {streak} Days</span>
          </div>
          <div className="prog" style={{ height: '8px', background: 'rgba(255,255,255,0.05)' }}>
            <span
              id="overallBar"
              style={{
                width: `${percentage}%`,
                transition: 'width 0.8s cubic-bezier(0.34, 1.56, 0.64, 1)',
                background: 'linear-gradient(90deg, #7c3aed 0%, #a855f7 100%)',
                boxShadow: '0 0 15px rgba(124, 58, 237, 0.4)'
              }}
            ></span>
          </div>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: '12px' }}>
            <strong id="overallNums" style={{ fontSize: '14px', color: 'white' }}>
              {completed.toLocaleString()} Tasks Mastery
            </strong>
            <span style={{
              fontSize: '20px',
              fontWeight: 800,
              color: '#a855f7',
              textShadow: '0 0 20px rgba(124, 58, 237, 0.3)'
            }}>
              {percentage}%
            </span>
          </div>
          <small className="muted" style={{ fontSize: '11px', marginTop: '8px', display: 'block', opacity: 0.6 }}>
            {formData?.duration ? `Target: ${formData.duration}-Year Roadmap` : 'Progress toward your goals'}
          </small>
        </div>
      </div>
      <GitHubProjects/>
      <StudyResources/>
      <TimeToolsWidget/>
    </div>
  );
}