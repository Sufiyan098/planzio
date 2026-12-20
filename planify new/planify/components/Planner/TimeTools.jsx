"use client";

import { useEffect, useRef, useState } from "react";

const LS_KEY = "planify_time_tools_v1";
const OPEN_STATE_KEY = "planify_time_tools_open";

function beep(duration = 800, frequency = 880, volume = 0.2) {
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
    // Fallback: do nothing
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
  // if target is earlier than now, schedule for next day
  if (target.getTime() <= now.getTime()) target.setDate(target.getDate() + 1);
  return target.getTime();
}

export default function TimeTools() {
  const [open, setOpen] = useState(false);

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

  // Effects: persist alarms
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
          // if within 1000ms window
          if (Math.abs(alarmMs - now.getTime()) < 1000) {
            // Fire
            beep();
            setAlarms((prev) =>
              prev.map((a) => (a.id === alarm.id ? { ...a, fired: true, enabled: false } : a))
            );
            try {
              if (Notification && Notification.permission === "granted") {
                new Notification("Alarm", { body: alarm.label || "Alarm" });
              }
            } catch {}
          }
        }
      });

      // Timer reach zero
      if (timerRunning && timerMs <= 0) {
        setTimerRunning(false);
        beep();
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

  const requestNotificationPermission = async () => {
    if (Notification && Notification.permission !== "granted") {
      try {
        await Notification.requestPermission();
      } catch {}
    }
  };

  // Persist open state
  useEffect(() => {
    try {
      const saved = localStorage.getItem(OPEN_STATE_KEY);
      if (saved !== null) {
        setOpen(JSON.parse(saved));
      }
    } catch {}
  }, []);

  useEffect(() => {
    try {
      localStorage.setItem(OPEN_STATE_KEY, JSON.stringify(open));
    } catch {}
  }, [open]);

  return (
    <div className="card">
      <div className="card-header">
        <h2 onClick={() => { setOpen((s) => !s); requestNotificationPermission(); }}>
          ⏰ Time Tools
          {swRunning && <span className="active-indicator">●</span>}
        </h2>
        <button 
          className="card-toggle"
          onClick={() => { setOpen((s) => !s); requestNotificationPermission(); }}
          aria-expanded={open}
        >
          {open ? "▼" : "▶"}
        </button>
      </div>

      {open && (
        <div className="card-content">
          {/* ALARMS SECTION */}
          <div className="tools-section">
            <h3 className="section-title">⏱️ Alarms</h3>
            
            <div className="alarm-input-group">
              <input 
                type="text"
                className="input-field"
                placeholder="Label" 
                value={newLabel} 
                onChange={(e) => setNewLabel(e.target.value)} 
              />
              <input 
                type="number" 
                min="1" 
                max="12" 
                className="input-field input-small"
                value={newHour} 
                onChange={(e) => setNewHour(e.target.value)} 
              />
              <span className="input-divider">:</span>
              <input 
                type="number" 
                min="0" 
                max="59" 
                className="input-field input-small"
                value={newMinute} 
                onChange={(e) => setNewMinute(e.target.value)} 
              />
              <select 
                className="input-field input-small"
                value={newAM ? "am" : "pm"} 
                onChange={(e) => setNewAM(e.target.value === "am")}
              >
                <option value="am">AM</option>
                <option value="pm">PM</option>
              </select>
              <button className="btn btn-add" onClick={addAlarm}>+</button>
            </div>

            <div className="alarms-list">
              {alarms.length === 0 && <div className="empty-state">No alarms yet</div>}
              {alarms.map((a) => (
                <div key={a.id} className={`alarm-item ${a.fired ? "alarm-fired" : ""}`}>
                  <div className="alarm-info">
                    <div className="alarm-label">{a.label}</div>
                    <div className="alarm-time">{formatClock(a.hour24, a.minute)}</div>
                  </div>
                  <div className="alarm-controls">
                    <button 
                      className={`btn-toggle ${a.enabled ? "active" : ""}`}
                      onClick={() => toggleAlarm(a.id)}
                      title={a.enabled ? "Disable alarm" : "Enable alarm"}
                    >
                      {a.enabled ? "✓" : "○"}
                    </button>
                    <button 
                      className="btn-delete"
                      onClick={() => removeAlarm(a.id)}
                      title="Delete alarm"
                    >
                      ✕
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="section-divider"></div>

          {/* TIMER SECTION */}
          <div className="tools-section">
            <h3 className="section-title">⏲️ Timer</h3>
            
            <div className="timer-input-group">
              <div className="timer-input-wrapper">
                <input 
                  type="number" 
                  min="0" 
                  className="input-field timer-input"
                  placeholder="00" 
                  id="timer-mm" 
                />
                <span className="timer-label">min</span>
              </div>
              <div className="timer-input-wrapper">
                <input 
                  type="number" 
                  min="0" 
                  className="input-field timer-input"
                  placeholder="00" 
                  id="timer-ss" 
                />
                <span className="timer-label">sec</span>
              </div>
              <button 
                className="btn btn-primary"
                onClick={() => {
                  const mm = Number(document.getElementById("timer-mm").value || 0);
                  const ss = Number(document.getElementById("timer-ss").value || 0);
                  startTimerWith((mm * 60 + ss) * 1000);
                }}
              >
                Start
              </button>
            </div>

            <div className="timer-display">{formatMs(timerMs)}</div>

            <div className="timer-controls">
              <button 
                className="btn btn-secondary"
                onClick={() => setTimerRunning((r) => !r)}
              >
                {timerRunning ? "Pause" : "Resume"}
              </button>
              <button 
                className="btn btn-ghost"
                onClick={resetTimer}
              >
                Reset
              </button>
            </div>
          </div>

          <div className="section-divider"></div>

          {/* STOPWATCH SECTION */}
          <div className="tools-section">
            <h3 className="section-title">⏱️ Stopwatch</h3>

            {swRunning ? (
              <div className="stopwatch-running">
                <div className="stopwatch-time">{formatMs(swTime)}</div>
                <div className="stopwatch-buttons">
                  <button className="btn btn-secondary" onClick={() => setSwRunning(false)}>Pause</button>
                  <button className="btn btn-primary" onClick={swLap}>Lap</button>
                </div>
              </div>
            ) : (
              <div className="stopwatch-idle">
                <div className="stopwatch-time">{formatMs(swTime)}</div>
                <div className="stopwatch-buttons">
                  <button className="btn btn-primary" onClick={swStart}>Start</button>
                  <button className="btn btn-secondary" onClick={swReset} disabled={swTime === 0}>Reset</button>
                </div>
              </div>
            )}

            {laps.length > 0 && (
              <div className="laps-list">
                <div className="laps-header">Laps</div>
                {laps.map((l, idx) => (
                  <div key={idx} className="lap-item">
                    <span className="lap-number">Lap {laps.length - idx}</span>
                    <span className="lap-time">{formatMs(l)}</span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      <style jsx>{`
        .card {
          background: rgba(255, 255, 255, 0.08);
          border-radius: 16px;
          border: 1px solid rgba(255, 255, 255, 0.15);
          backdrop-filter: blur(12px);
          -webkit-backdrop-filter: blur(12px);
          box-shadow: 0 8px 32px rgba(0, 0, 0, 0.3);
          color: var(--sub);
          overflow: hidden;
        }

        .card-header {
          display: flex;
          align-items: center;
          justify-content: space-between;
          padding: 14px 16px;
          border-bottom: 1px solid var(--border);
          cursor: pointer;
          transition: background 0.2s ease;
        }

        .card-header:hover {
          background: rgba(255, 255, 255, 0.05);
        }

        .card-header h2 {
          margin: 0;
          font-size: 16px;
          color: var(--text);
          display: flex;
          align-items: center;
          gap: 8px;
          flex: 1;
        }

        .active-indicator {
          color: #22c55e;
          font-size: 12px;
          animation: pulse 2s infinite;
        }

        @keyframes pulse {
          0%, 100% { opacity: 1; }
          50% { opacity: 0.5; }
        }

        .card-toggle {
          background: none;
          border: none;
          color: var(--muted);
          cursor: pointer;
          font-size: 12px;
          padding: 4px 8px;
          transition: all 0.2s ease;
        }

        .card-toggle:hover {
          color: var(--text);
        }

        .card-content {
          padding: 16px;
          display: flex;
          flex-direction: column;
          gap: 12px;
          max-height: 600px;
          overflow-y: auto;
        }

        .tools-section {
          display: flex;
          flex-direction: column;
          gap: 12px;
        }

        .section-title {
          margin: 0;
          font-size: 12px;
          font-weight: 700;
          color: var(--text);
          letter-spacing: 0.5px;
          text-transform: uppercase;
        }

        .section-divider {
          height: 1px;
          background: rgba(255, 255, 255, 0.1);
          margin: 4px 0;
        }

        /* ALARMS STYLES */
        .alarm-input-group {
          display: flex;
          gap: 6px;
          align-items: center;
          flex-wrap: wrap;
        }

        .input-field {
          background: var(--brand);
          border: 1px solid var(--border);
          color: var(--sub);
          padding: 8px 10px;
          border-radius: 8px;
          font-size: 12px;
          font-family: inherit;
          flex: 1;
          min-width: 80px;
          transition: border-color 0.2s ease;
        }

        .input-field:focus {
          outline: none;
          border-color: var(--btn-hover-border);
          background: rgba(79, 39, 107, 0.4);
        }

        .input-field::placeholder {
          color: var(--muted);
          opacity: 0.6;
        }

        .input-small {
          flex: 0.4 !important;
          min-width: 50px !important;
          padding: 8px 4px !important;
          text-align: center;
        }

        .input-divider {
          color: var(--muted);
          font-weight: bold;
          margin: -4px 0 0 0;
        }

        .btn-add {
          padding: 8px 10px;
          background: var(--btn-color);
          border: 1px solid var(--btn-border);
          color: var(--btn-text);
          border-radius: 8px;
          cursor: pointer;
          font-weight: 700;
          font-size: 12px;
          transition: all 0.2s ease;
        }

        .btn-add:hover {
          border-color: var(--btn-hover-border);
          background: rgba(201, 208, 218, 0.8);
        }

        .alarms-list {
          display: flex;
          flex-direction: column;
          gap: 6px;
          max-height: 150px;
          overflow-y: auto;
        }

        .alarm-item {
          display: flex;
          justify-content: space-between;
          align-items: center;
          padding: 8px 10px;
          background: rgba(255, 255, 255, 0.05);
          border: 1px solid rgba(255, 255, 255, 0.1);
          border-radius: 8px;
          transition: all 0.2s ease;
          gap: 8px;
        }

        .alarm-item:hover {
          background: rgba(255, 255, 255, 0.08);
          border-color: rgba(255, 255, 255, 0.15);
        }

        .alarm-item.alarm-fired {
          background: rgba(220, 38, 38, 0.15);
          border-color: rgba(220, 38, 38, 0.3);
        }

        .alarm-info {
          display: flex;
          flex-direction: column;
          gap: 2px;
          flex: 1;
        }

        .alarm-label {
          font-size: 12px;
          font-weight: 600;
          color: var(--text);
        }

        .alarm-time {
          font-size: 11px;
          font-family: "Share Tech Mono", monospace;
          color: var(--muted);
        }

        .alarm-controls {
          display: flex;
          gap: 4px;
        }

        .btn-toggle {
          padding: 4px 6px;
          background: rgba(255, 255, 255, 0.1);
          border: 1px solid rgba(255, 255, 255, 0.15);
          color: var(--muted);
          border-radius: 5px;
          cursor: pointer;
          font-size: 11px;
          transition: all 0.2s ease;
        }

        .btn-toggle.active {
          background: rgba(34, 197, 94, 0.2);
          border-color: rgba(34, 197, 94, 0.5);
          color: #22c55e;
        }

        .btn-delete {
          padding: 4px 6px;
          background: rgba(220, 38, 38, 0.1);
          border: 1px solid rgba(220, 38, 38, 0.3);
          color: #dc2626;
          border-radius: 5px;
          cursor: pointer;
          font-size: 11px;
          transition: all 0.2s ease;
        }

        .btn-delete:hover {
          background: rgba(220, 38, 38, 0.2);
          border-color: rgba(220, 38, 38, 0.5);
        }

        .empty-state {
          text-align: center;
          padding: 10px;
          font-size: 11px;
          color: var(--muted);
        }

        /* TIMER STYLES */
        .timer-input-group {
          display: flex;
          gap: 8px;
          align-items: flex-end;
        }

        .timer-input-wrapper {
          display: flex;
          flex-direction: column;
          gap: 3px;
          flex: 1;
        }

        .timer-input {
          text-align: center;
          font-family: "Share Tech Mono", monospace;
          font-size: 14px;
          padding: 8px;
        }

        .timer-label {
          font-size: 10px;
          color: var(--muted);
          text-align: center;
          text-transform: uppercase;
          letter-spacing: 0.3px;
        }

        .timer-display {
          text-align: center;
          font-family: "Share Tech Mono", monospace;
          font-size: 24px;
          font-weight: 700;
          color: var(--text);
          letter-spacing: 1px;
          padding: 12px;
          background: rgba(255, 255, 255, 0.05);
          border-radius: 8px;
          border: 1px solid rgba(255, 255, 255, 0.1);
        }

        .timer-controls {
          display: flex;
          gap: 6px;
        }

        /* STOPWATCH STYLES */
        .stopwatch-running,
        .stopwatch-idle {
          display: flex;
          flex-direction: column;
          gap: 10px;
        }

        .stopwatch-time {
          text-align: center;
          font-family: "Share Tech Mono", monospace;
          font-size: 28px;
          font-weight: 700;
          color: var(--text);
          letter-spacing: 1px;
          padding: 12px;
          background: rgba(255, 255, 255, 0.05);
          border-radius: 8px;
          border: 1px solid rgba(255, 255, 255, 0.1);
        }

        .stopwatch-buttons {
          display: flex;
          gap: 6px;
        }

        .laps-list {
          max-height: 120px;
          overflow-y: auto;
          padding: 8px;
          background: rgba(255, 255, 255, 0.05);
          border-radius: 8px;
          border: 1px solid rgba(255, 255, 255, 0.1);
        }

        .laps-header {
          font-size: 10px;
          font-weight: 700;
          color: var(--muted);
          text-transform: uppercase;
          letter-spacing: 0.3px;
          margin-bottom: 6px;
          padding-bottom: 4px;
          border-bottom: 1px solid rgba(255, 255, 255, 0.1);
        }

        .lap-item {
          display: flex;
          justify-content: space-between;
          padding: 4px 6px;
          font-size: 11px;
          font-family: "Share Tech Mono", monospace;
          color: var(--sub);
        }

        .lap-number {
          color: var(--muted);
        }

        .lap-time {
          font-weight: 600;
        }

        /* BUTTON STYLES */
        .btn {
          padding: 6px 10px;
          background: var(--btn-color);
          border: 1px solid var(--btn-border);
          color: var(--btn-text);
          border-radius: 6px;
          cursor: pointer;
          font-weight: 600;
          font-size: 11px;
          transition: all 0.2s ease;
        }

        .btn:hover:not(:disabled) {
          border-color: var(--btn-hover-border);
          background: rgba(201, 208, 218, 0.8);
        }

        .btn:disabled {
          opacity: 0.5;
          cursor: not-allowed;
        }

        .btn-primary {
          background: var(--btn-color);
          border: 1px solid var(--btn-border);
          color: var(--btn-text);
        }

        .btn-primary:hover {
          border-color: var(--btn-hover-border);
          background: rgba(201, 208, 218, 0.8);
        }

        .btn-secondary {
          background: rgba(255, 255, 255, 0.08);
          border: 1px solid rgba(255, 255, 255, 0.15);
          color: var(--text);
        }

        .btn-secondary:hover {
          background: rgba(255, 255, 255, 0.12);
          border-color: rgba(255, 255, 255, 0.25);
        }

        .btn-ghost {
          background: transparent;
          border: 1px solid rgba(255, 255, 255, 0.1);
          color: var(--muted);
        }

        .btn-ghost:hover {
          background: rgba(255, 255, 255, 0.05);
          border-color: rgba(255, 255, 255, 0.2);
        }

        /* Scrollbar Styling */
        .card-content::-webkit-scrollbar,
        .alarms-list::-webkit-scrollbar,
        .laps-list::-webkit-scrollbar {
          width: 5px;
        }

        .card-content::-webkit-scrollbar-track,
        .alarms-list::-webkit-scrollbar-track,
        .laps-list::-webkit-scrollbar-track {
          background: rgba(255, 255, 255, 0.05);
          border-radius: 3px;
        }

        .card-content::-webkit-scrollbar-thumb,
        .alarms-list::-webkit-scrollbar-thumb,
        .laps-list::-webkit-scrollbar-thumb {
          background: rgba(255, 255, 255, 0.2);
          border-radius: 3px;
        }

        .card-content::-webkit-scrollbar-thumb:hover,
        .alarms-list::-webkit-scrollbar-thumb:hover,
        .laps-list::-webkit-scrollbar-thumb:hover {
          background: rgba(255, 255, 255, 0.3);
        }

        @media (max-width: 640px) {
          .stopwatch-time,
          .timer-display {
            font-size: 20px;
          }

          .alarm-input-group {
            flex-wrap: wrap;
          }

          .input-small {
            min-width: 45px !important;
          }
        }
      `}</style>
    </div>
  );
}
