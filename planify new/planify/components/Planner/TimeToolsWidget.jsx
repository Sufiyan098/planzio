"use client";

import { useEffect, useRef, useState } from "react";

const LS_KEY = "planify_time_tools_v1";
const ALARM_SOUND_URL = "/evolving_dream.mp3";

// Play custom alarm sound - uses evolving_dream.mp3
function playAlarmSound(customAudioUrl = ALARM_SOUND_URL) {
  try {
    const audio = new Audio(customAudioUrl);
    audio.volume = 0.7;
    audio.play().catch((e) => {
      console.warn("Audio play failed, falling back to beep", e);
      beep();
    });
  } catch (e) {
    console.warn("Audio not available", e);
    beep();
  }
}

function beep(duration = 800, frequency = 880, volume = 0.3) {
  try {
    const ctx = new (window.AudioContext || window.webkitAudioContext)();
    const o = ctx.createOscillator();
    const g = ctx.createGain();
    o.type = "sine";
    o.frequency.value = frequency;
    g.gain.value = volume;
    o.connect(g);
    g.connect(ctx.destination);
    o.start();
    setTimeout(() => {
      o.stop();
      ctx.close();
    }, duration);
  } catch (e) {
    console.warn("Audio not available", e);
  }
}

function formatClock(hour24, minute) {
  const am = hour24 < 12;
  const hour12 = hour24 % 12 === 0 ? 12 : hour24 % 12;
  return `${String(hour12).padStart(2, "0")}:${String(minute).padStart(2, "0")} ${am ? "AM" : "PM"}`;
}

function parseTimeToMs(hour24, minute) {
  const now = new Date();
  const target = new Date(now);
  target.setHours(hour24, minute, 0, 0);
  if (target.getTime() <= now.getTime()) target.setDate(target.getDate() + 1);
  return target.getTime();
}

export default function TimeToolsWidget() {
  const [activeTab, setActiveTab] = useState(0);
  const [startX, setStartX] = useState(0);
  const [currentTime, setCurrentTime] = useState(new Date());
  const containerRef = useRef(null);

  // Clock effect
  useEffect(() => {
    const timer = setInterval(() => setCurrentTime(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  // Alarms
  const [alarms, setAlarms] = useState(() => {
    try {
      const raw = localStorage.getItem(LS_KEY);
      if (!raw) return [];
      const parsed = JSON.parse(raw).alarms || [];
      return parsed;
    } catch {
      return [];
    }
  });
  const [newLabel, setNewLabel] = useState("");
  const [newHour, setNewHour] = useState(7);
  const [newMinute, setNewMinute] = useState(0);
  const [newAM, setNewAM] = useState(true);

  // Timer
  const [timerMs, setTimerMs] = useState(0);
  const [timerRunning, setTimerRunning] = useState(false);
  const timerRef = useRef(null);

  // Stopwatch
  const [swTime, setSwTime] = useState(0);
  const [swRunning, setSwRunning] = useState(false);
  const swRef = useRef(null);
  const [laps, setLaps] = useState([]);

  // Persist alarms
  useEffect(() => {
    const payload = { alarms };
    localStorage.setItem(LS_KEY, JSON.stringify(payload));
  }, [alarms]);

  // Alarm checking
  useEffect(() => {
    const id = setInterval(() => {
      const now = new Date();
      alarms.forEach((alarm) => {
        if (alarm.enabled && !alarm.fired) {
          const alarmMs = parseTimeToMs(alarm.hour24, alarm.minute);
          if (Math.abs(alarmMs - now.getTime()) < 1000) {
            playAlarmSound();
            setAlarms((prev) =>
              prev.map((a) => (a.id === alarm.id ? { ...a, fired: true, enabled: false } : a))
            );
            try {
              if (Notification && Notification.permission === "granted") {
                new Notification("⏰ Alarm!", { body: alarm.label || "Alarm", tag: "alarm" });
              }
            } catch {}
          }
        }
      });

      if (timerRunning && timerMs <= 0) {
        setTimerRunning(false);
        playAlarmSound();
      }
    }, 600);

    return () => clearInterval(id);
  }, [alarms, timerRunning, timerMs]);

  // Timer runner
  useEffect(() => {
    if (timerRunning) {
      timerRef.current = setInterval(() => {
        setTimerMs((t) => Math.max(0, t - 1000));
      }, 1000);
    } else if (timerRef.current) {
      clearInterval(timerRef.current);
      timerRef.current = null;
    }
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [timerRunning]);

  // Stopwatch runner
  useEffect(() => {
    if (swRunning) {
      swRef.current = setInterval(() => {
        setSwTime((t) => t + 10);
      }, 10);
    } else if (swRef.current) {
      clearInterval(swRef.current);
      swRef.current = null;
    }
    return () => {
      if (swRef.current) clearInterval(swRef.current);
    };
  }, [swRunning]);

  const addAlarm = () => {
    let hour = Number(newHour);
    const minute = Number(newMinute);
    if (!newAM && hour !== 12) hour = (hour + 12) % 24;
    if (newAM && hour === 12) hour = 0;

    const alarm = {
      id: Date.now() + Math.random(),
      label: newLabel || "Alarm",
      hour24: hour,
      minute,
      enabled: true,
      fired: false,
    };
    setAlarms((a) => [...a, alarm]);
    setNewLabel("");
  };

  const removeAlarm = (id) => setAlarms((a) => a.filter((x) => x.id !== id));
  const toggleAlarm = (id) => setAlarms((a) => a.map((x) => (x.id === id ? { ...x, enabled: !x.enabled } : x)));

  const startTimerWith = (ms) => {
    setTimerMs(ms);
    setTimerRunning(true);
  };

  const resetTimer = () => {
    setTimerRunning(false);
    setTimerMs(0);
  };

  const swStart = () => setSwRunning(true);
  const swPause = () => setSwRunning(false);
  const swReset = () => {
    setSwRunning(false);
    setSwTime(0);
    setLaps([]);
  };
  const swLap = () => setLaps((s) => [swTime, ...s]);

  const formatMs = (ms) => {
    const hours = Math.floor(ms / 3600000);
    const minutes = Math.floor((ms % 3600000) / 60000);
    const seconds = Math.floor((ms % 60000) / 1000);
    const centis = Math.floor((ms % 1000) / 10);
    return `${hours > 0 ? String(hours).padStart(2, "0") + ":" : ""}${String(minutes).padStart(2, "0")}:${String(seconds).padStart(2, "0")}.${String(centis).padStart(2, "0")}`;
  };

  // Swipe handlers
  const handleTouchStart = (e) => {
    setStartX(e.touches[0].clientX);
  };

  const handleTouchEnd = (e) => {
    const endX = e.changedTouches[0].clientX;
    const diff = startX - endX;

    if (Math.abs(diff) > 50) {
      if (diff > 0) {
        // Swiped left - next tab
        setActiveTab((t) => (t + 1) % 3);
      } else {
        // Swiped right - prev tab
        setActiveTab((t) => (t - 1 + 3) % 3);
      }
    }
  };

  const tabs = [
    {
      name: "⏱️ Alarms",
      icon: "🔔",
      content: (
        <div className="tab-content">
          <div className="compact-input-group">
            <input
              type="text"
              className="compact-input"
              placeholder="Label"
              value={newLabel}
              onChange={(e) => setNewLabel(e.target.value)}
            />
            <input
              type="number"
              min="1"
              max="12"
              className="compact-input compact-time-input"
              value={newHour}
              onChange={(e) => setNewHour(e.target.value)}
            />
            <span className="divider">:</span>
            <input
              type="number"
              min="0"
              max="59"
              className="compact-input compact-time-input"
              value={newMinute}
              onChange={(e) => setNewMinute(e.target.value)}
            />
            <select
              className="compact-input compact-time-input"
              value={newAM ? "am" : "pm"}
              onChange={(e) => setNewAM(e.target.value === "am")}
            >
              <option value="am">AM</option>
              <option value="pm">PM</option>
            </select>
            <button className="compact-btn-add" onClick={addAlarm}>
              +
            </button>
          </div>

          <div className="compact-list">
            {alarms.length === 0 ? (
              <div className="empty-msg">No alarms</div>
            ) : (
              alarms.map((a) => (
                <div key={a.id} className="compact-item">
                  <div className="item-info">
                    <div className="item-label">{a.label}</div>
                    <div className="item-time">{formatClock(a.hour24, a.minute)}</div>
                  </div>
                  <div className="item-actions">
                    <button
                      className={`icon-btn ${a.enabled ? "active" : ""}`}
                      onClick={() => toggleAlarm(a.id)}
                    >
                      {a.enabled ? "✓" : "○"}
                    </button>
                    <button className="icon-btn delete" onClick={() => removeAlarm(a.id)}>
                      ✕
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      ),
    },
    {
      name: "⏲️ Timer",
      icon: "⏲️",
      content: (
        <div className="tab-content">
          <div className="timer-display">{formatMs(timerMs)}</div>
          <div className="compact-input-group">
            <div className="timer-input-wrapper">
              <input
                type="number"
                min="0"
                className="compact-input"
                placeholder="00"
                id="timer-mm"
              />
              <span className="input-label">min</span>
            </div>
            <div className="timer-input-wrapper">
              <input
                type="number"
                min="0"
                className="compact-input"
                placeholder="00"
                id="timer-ss"
              />
              <span className="input-label">sec</span>
            </div>
          </div>
          <div className="compact-btn-group">
            <button
              className="compact-btn"
              onClick={() => {
                const mm = Number(document.getElementById("timer-mm").value || 0);
                const ss = Number(document.getElementById("timer-ss").value || 0);
                startTimerWith((mm * 60 + ss) * 1000);
              }}
            >
              Start
            </button>
            <button
              className="compact-btn"
              onClick={() => setTimerRunning((r) => !r)}
            >
              {timerRunning ? "Pause" : "Resume"}
            </button>
            <button className="compact-btn" onClick={resetTimer}>
              Reset
            </button>
          </div>
        </div>
      ),
    },
    {
      name: "⏱️ Stopwatch",
      icon: "⏱️",
      content: (
        <div className="tab-content">
          <div className="stopwatch-display">{formatMs(swTime)}</div>
          <div className="compact-btn-group">
            <button className="compact-btn" onClick={swStart} disabled={swRunning}>
              Start
            </button>
            <button className="compact-btn" onClick={swPause} disabled={!swRunning}>
              Pause
            </button>
            <button className="compact-btn" onClick={swReset}>
              Reset
            </button>
            <button className="compact-btn" onClick={swLap} disabled={!swRunning}>
              Lap
            </button>
          </div>

          {laps.length > 0 && (
            <div className="compact-laps">
              {laps.map((l, idx) => (
                <div key={idx} className="lap-item">
                  <span>Lap {laps.length - idx}</span>
                  <span>{formatMs(l)}</span>
                </div>
              ))}
            </div>
          )}
        </div>
      ),
    },
  ];

  return (
    <div className="time-widget-container">
      <div className="time-widget card overflow-hidden">
        <div className="card-header flex flex-col items-start gap-1">
          <div className="flex justify-between items-center w-full">
            <h2>⏰ Time Tools</h2>
            <div className="text-[12px] font-mono font-bold text-white/40 tracking-widest bg-white/5 px-2 py-1 rounded-md border border-white/5">
              {currentTime.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' })}
            </div>
          </div>
          <p className="text-[9px] uppercase tracking-[0.2em] font-bold text-violet-400/60">Productivity Companion</p>
        </div>
        
        <div className="card-body">
          <div className="widget-tabs" ref={containerRef} onTouchStart={handleTouchStart} onTouchEnd={handleTouchEnd}>
            {tabs.map((tab, idx) => (
              <button
                key={idx}
                className={`tab-indicator ${idx === activeTab ? "active" : ""}`}
                onClick={() => setActiveTab(idx)}
                title={tab.name}
              >
                {tab.icon}
              </button>
            ))}
          </div>

          <div className="widget-content">{tabs[activeTab].content}</div>
        </div>
      </div>

      <style jsx>{`
        .time-widget-container {
          margin-top: 16px;
        }

        .time-widget {
          background: rgba(255, 255, 255, 0.05);
          border-radius: 24px;
          border: 1px solid rgba(255, 255, 255, 0.1);
          backdrop-filter: blur(20px);
          -webkit-backdrop-filter: blur(20px);
          box-shadow: 0 12px 40px rgba(0, 0, 0, 0.4);
          transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
        }

        .time-widget:hover {
          border-color: rgba(255, 255, 255, 0.15);
          background: rgba(255, 255, 255, 0.07);
        }

        .time-widget.card {
          color: var(--sub);
        }

        .card-header {
          display: flex;
          padding: 16px 20px;
          border-bottom: 1px solid rgba(255, 255, 255, 0.08);
          background: rgba(255, 255, 255, 0.03);
        }

        .card-header h2 {
          margin: 0;
          font-size: 15px;
          color: var(--text);
          font-weight: 800;
          letter-spacing: 0.5px;
          text-transform: uppercase;
        }

        .card-body {
          padding: 16px;
        }

        .widget-tabs {
          display: flex;
          gap: 10px;
          margin-bottom: 16px;
          justify-content: center;
          touch-action: pan-y;
          user-select: none;
        }

        .tab-indicator {
          width: 44px;
          height: 44px;
          border-radius: 12px;
          background: rgba(255, 255, 255, 0.03);
          border: 1px solid rgba(255, 255, 255, 0.05);
          color: rgba(255, 255, 255, 0.3);
          font-size: 20px;
          cursor: pointer;
          display: flex;
          align-items: center;
          justify-content: center;
          transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
          padding: 0;
        }

        .tab-indicator:hover {
          background: rgba(255, 255, 255, 0.08);
          border-color: rgba(255, 255, 255, 0.1);
          color: rgba(255, 255, 255, 0.6);
          transform: translateY(-3px);
        }

        .tab-indicator.active {
          background: linear-gradient(135deg, rgba(124, 58, 237, 0.4) 0%, rgba(168, 85, 247, 0.4) 100%);
          border-color: rgba(124, 58, 237, 0.5);
          color: white;
          box-shadow: 0 8px 16px rgba(124, 58, 237, 0.2);
          transform: scale(1.05);
        }

        .widget-content {
          max-height: 480px;
          overflow-y: auto;
          padding: 4px 0;
        }

        .tab-content {
          display: flex;
          flex-direction: column;
          gap: 14px;
        }

        /* Compact Inputs */
        .compact-input-group {
          display: flex;
          gap: 6px;
          align-items: center;
          flex-wrap: wrap;
          padding: 10px;
          background: rgba(255, 255, 255, 0.02);
          border-radius: 12px;
          border: 1px solid rgba(255, 255, 255, 0.05);
        }

        .compact-input {
          background: rgba(0, 0, 0, 0.2);
          border: 1px solid rgba(255, 255, 255, 0.08);
          color: white;
          padding: 8px 10px;
          border-radius: 8px;
          font-size: 12px;
          flex: 1;
          min-width: 60px;
          transition: all 0.2s ease;
          font-family: var(--main-font);
        }

        .compact-input:focus {
          outline: none;
          border-color: rgba(124, 58, 237, 0.4);
          background: rgba(0, 0, 0, 0.3);
          box-shadow: 0 0 0 3px rgba(124, 58, 237, 0.1);
        }

        .compact-time-input {
          min-width: 50px !important;
          text-align: center;
          flex: 0.6 !important;
          font-family: "Share Tech Mono", monospace;
          font-weight: bold;
        }

        .divider {
          color: rgba(255, 255, 255, 0.2);
          font-weight: bold;
          margin: 0 2px;
        }

        .compact-btn-add {
          width: 34px;
          height: 34px;
          background: linear-gradient(135deg, #7c3aed, #a855f7);
          border: none;
          color: white;
          border-radius: 8px;
          cursor: pointer;
          font-weight: 800;
          font-size: 18px;
          display: flex;
          align-items: center;
          justify-content: center;
          transition: all 0.2s ease;
          box-shadow: 0 4px 10px rgba(124, 58, 237, 0.3);
        }

        .compact-btn-add:hover {
          transform: scale(1.05) rotate(90deg);
          box-shadow: 0 6px 14px rgba(124, 58, 237, 0.4);
        }

        /* Lists */
        .compact-list {
          display: flex;
          flex-direction: column;
          gap: 8px;
          max-height: 220px;
          overflow-y: auto;
          padding-right: 4px;
        }

        .compact-item {
          display: flex;
          justify-content: space-between;
          align-items: center;
          padding: 10px 12px;
          background: rgba(255, 255, 255, 0.03);
          border: 1px solid rgba(255, 255, 255, 0.05);
          border-radius: 12px;
          gap: 10px;
          transition: all 0.2s ease;
        }

        .compact-item:hover {
          background: rgba(255, 255, 255, 0.06);
          border-color: rgba(255, 255, 255, 0.1);
          transform: translateX(2px);
        }

        .item-info {
          flex: 1;
          display: flex;
          flex-direction: column;
          gap: 2px;
        }

        .item-label {
          font-size: 12px;
          font-weight: 700;
          color: white;
        }

        .item-time {
          font-size: 11px;
          font-family: "Share Tech Mono", monospace;
          color: rgba(255, 255, 255, 0.4);
          letter-spacing: 0.5px;
        }

        .item-actions {
          display: flex;
          gap: 6px;
        }

        .icon-btn {
          width: 28px;
          height: 28px;
          background: rgba(255, 255, 255, 0.05);
          border: 1px solid rgba(255, 255, 255, 0.08);
          color: rgba(255, 255, 255, 0.4);
          border-radius: 8px;
          cursor: pointer;
          font-size: 10px;
          display: flex;
          align-items: center;
          justify-content: center;
          transition: all 0.2s ease;
        }

        .icon-btn.active {
          background: rgba(34, 197, 94, 0.15);
          border-color: rgba(34, 197, 94, 0.3);
          color: #4ade80;
          box-shadow: 0 0 10px rgba(34, 197, 94, 0.1);
        }

        .icon-btn.delete {
          background: rgba(239, 68, 68, 0.1);
          border-color: rgba(239, 68, 68, 0.2);
          color: #f87171;
        }

        .icon-btn.delete:hover {
          background: #ef4444;
          color: white;
          border-color: #ef4444;
        }

        .empty-msg {
          text-align: center;
          padding: 20px;
          font-size: 11px;
          color: rgba(255, 255, 255, 0.2);
          font-style: italic;
        }

        /* Timer & Stopwatch Displays */
        .timer-display,
        .stopwatch-display {
          text-align: center;
          font-family: "Share Tech Mono", monospace;
          font-size: 26px;
          font-weight: 800;
          color: white;
          letter-spacing: 2px;
          padding: 24px 10px;
          background: linear-gradient(180deg, rgba(255, 255, 255, 0.05) 0%, rgba(255, 255, 255, 0.02) 100%);
          border-radius: 16px;
          border: 1px solid rgba(255, 255, 255, 0.08);
          margin-bottom: 8px;
          text-shadow: 0 0 20px rgba(255, 255, 255, 0.1);
        }

        .timer-input-wrapper {
          display: flex;
          flex-direction: column;
          gap: 4px;
          flex: 1;
        }

        .input-label {
          font-size: 9px;
          color: rgba(255, 255, 255, 0.3);
          text-align: center;
          text-transform: uppercase;
          letter-spacing: 1px;
          font-weight: 800;
        }

        /* Buttons */
        .compact-btn-group {
          display: flex;
          gap: 8px;
          flex-wrap: wrap;
        }

        .compact-btn {
          flex: 1;
          min-width: 60px;
          padding: 10px 12px;
          background: rgba(255, 255, 255, 0.05);
          border: 1px solid rgba(255, 255, 255, 0.1);
          color: white;
          border-radius: 10px;
          cursor: pointer;
          font-weight: 700;
          font-size: 11px;
          text-transform: uppercase;
          letter-spacing: 0.5px;
          transition: all 0.2s ease;
        }

        .compact-btn:hover:not(:disabled) {
          background: rgba(255, 255, 255, 0.1);
          border-color: rgba(255, 255, 255, 0.2);
          transform: translateY(-1px);
        }

        .compact-btn:active:not(:disabled) {
          transform: translateY(0);
        }

        .compact-btn:disabled {
          opacity: 0.3;
          cursor: not-allowed;
        }

        /* Laps */
        .compact-laps {
          max-height: 140px;
          overflow-y: auto;
          padding: 10px;
          background: rgba(0, 0, 0, 0.2);
          border-radius: 12px;
          border: 1px solid rgba(255, 255, 255, 0.05);
          display: flex;
          flex-direction: column;
          gap: 6px;
        }

        .lap-item {
          display: flex;
          justify-content: space-between;
          padding: 6px 8px;
          font-size: 11px;
          font-family: "Share Tech Mono", monospace;
          color: rgba(255, 255, 255, 0.6);
          border-radius: 6px;
          background: rgba(255, 255, 255, 0.02);
        }

        .lap-item span:first-child {
          color: rgba(255, 255, 255, 0.3);
          font-weight: bold;
        }

        /* Scrollbars */
        .widget-content::-webkit-scrollbar,
        .compact-list::-webkit-scrollbar,
        .compact-laps::-webkit-scrollbar {
          width: 5px;
        }

        .widget-content::-webkit-scrollbar-track,
        .compact-list::-webkit-scrollbar-track,
        .compact-laps::-webkit-scrollbar-track {
          background: transparent;
        }

        .widget-content::-webkit-scrollbar-thumb,
        .compact-list::-webkit-scrollbar-thumb,
        .compact-laps::-webkit-scrollbar-thumb {
          background: rgba(255, 255, 255, 0.1);
          border-radius: 10px;
        }

        .widget-content::-webkit-scrollbar-thumb:hover,
        .compact-list::-webkit-scrollbar-thumb:hover,
        .compact-laps::-webkit-scrollbar-thumb:hover {
          background: rgba(255, 255, 255, 0.2);
        }

        @media (max-width: 640px) {
          .timer-display,
          .stopwatch-display {
            font-size: 22px;
            padding: 18px 10px;
          }

          .tab-indicator {
            width: 40px;
            height: 40px;
          }
        }
      `}</style>
    </div>
  );
}
