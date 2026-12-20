"use client";
import { useState, useMemo, useCallback } from "react";
import GuideCard from "./GuideCard";
import { FiInfo } from "react-icons/fi";
import { DEFAULT_WEEK_RHYTHM, moduleForWeek } from "@/lib/defaultPlanner";

export default function Calendar({
  selectedDate,
  onDateSelect,
  dayProgress,
  weekRhythm,
  PHASES,
  curriculum,
  startDate,
}) {
  // Use dynamic weekRhythm from props or fall back to default
  const WEEK_RHYTHM = weekRhythm || DEFAULT_WEEK_RHYTHM;
  const CURRICULUM = curriculum || {};
  const [currentMonth, setCurrentMonth] = useState(new Date());
  const [openInfo, setOpenInfo] = useState(false);
  const [isWeekView, setIsWeekView] = useState(false);
  const [currentWeekStart, setCurrentWeekStart] = useState(() => {
    const d = new Date();
    d.setDate(d.getDate() - d.getDay());
    return d;
  });

  const START_DATE = startDate || new Date();
  START_DATE.setHours(0, 0, 0, 0);

  const closeInfo = useCallback(() => setOpenInfo(false), []);

  /* ---------------- helpers ---------------- */

  const getModuleForDay = (date) => {
    const track = WEEK_RHYTHM[date.getDay()];
    const msPerDay = 24 * 60 * 60 * 1000;
    const weekIndex = Math.floor((date - START_DATE) / msPerDay / 7);
    const modules = Array.isArray(CURRICULUM[track]) ? CURRICULUM[track] : [];
    let module = moduleForWeek(modules, weekIndex) || track;
    
    // Truncate to keep size small
    if (module.length > 20) {
      return module.substring(0, 17) + "...";
    }
    return module;
  };

  const startOfMonth = (d) => new Date(d.getFullYear(), d.getMonth(), 1);
  const endOfMonth = (d) => new Date(d.getFullYear(), d.getMonth() + 1, 0);

  const startOfWeek = (d) => {
    const date = new Date(d);
    date.setDate(date.getDate() - date.getDay());
    return date;
  };

  const addDays = (d, n) => {
    const date = new Date(d);
    date.setDate(date.getDate() + n);
    return date;
  };

  const isSameDay = (a, b) =>
    a &&
    b &&
    a.getFullYear() === b.getFullYear() &&
    a.getMonth() === b.getMonth() &&
    a.getDate() === b.getDate();

  const isoDate = (d) =>
    new Date(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()))
      .toISOString()
      .slice(0, 10);

  /* ---------------- month days ---------------- */

  const days = useMemo(() => {
    const start = startOfMonth(currentMonth);
    const end = endOfMonth(currentMonth);
    const firstDow = start.getDay();
    const arr = [];

    for (let i = 0; i < firstDow; i++) arr.push({ type: "blank" });

    for (let d = 1; d <= end.getDate(); d++) {
      const date = new Date(
        currentMonth.getFullYear(),
        currentMonth.getMonth(),
        d
      );
      date.setHours(0,0,0,0);
      const key = isoDate(date);
      const module = getModuleForDay(date);

      arr.push({
        type: "day",
        date,
        day: d,
        track: module,
        progress: dayProgress?.[key] || 0,
        isSelected: selectedDate && isSameDay(date, selectedDate),
      });
    }

    return arr;
  }, [currentMonth, dayProgress, selectedDate, WEEK_RHYTHM, CURRICULUM, START_DATE]);

  /* ---------------- week days ---------------- */

  const weekDays = useMemo(() => {
    const start = startOfWeek(currentWeekStart);
    return Array.from({ length: 7 }, (_, i) => {
      const date = addDays(start, i);
      date.setHours(0,0,0,0);
      const key = isoDate(date);
      const module = getModuleForDay(date);

      return {
        date,
        label: date.toLocaleDateString("en-US", { weekday: "short" }),
        day: date.getDate(),
        track: module,
        progress: dayProgress?.[key] || 0,
        isSelected: selectedDate && isSameDay(date, selectedDate),
      };
    });
  }, [currentWeekStart, dayProgress, selectedDate, WEEK_RHYTHM, CURRICULUM, START_DATE]);

  /* ---------------- handlers ---------------- */

  const handlePrevMonth = () =>
    setCurrentMonth(
      new Date(currentMonth.getFullYear(), currentMonth.getMonth() - 1, 1)
    );

  const handleNextMonth = () =>
    setCurrentMonth(
      new Date(currentMonth.getFullYear(), currentMonth.getMonth() + 1, 1)
    );

  const handleDayClick = (date) => {
    onDateSelect(date);
    setCurrentWeekStart(startOfWeek(date));
  };

  /* ---------------- render ---------------- */

  return (
    <div className="card" id="calCard">
      {/* ---------- HEADER ---------- */}
      <div className="head">
        <h2 id="monthTitle">
          {isWeekView
            ? `${weekDays[0].date.toLocaleDateString()} – ${weekDays[6].date.toLocaleDateString()}`
            : currentMonth.toLocaleString("en-US", {
                month: "long",
                year: "numeric",
              })}
        </h2>

        <div className="row gap-2">
          {/* Info */}
          <button
            className="btn"
            onClick={() => setOpenInfo(true)}
            aria-label="How scheduling works"
          >
            <FiInfo size={18} />
          </button>

          <GuideCard open={openInfo} onClose={closeInfo} PHASES={PHASES} />

          {/* Week toggle — RIGHT of info */}
          <button
            className="btn ghost"
            title="Toggle week view"
            onClick={() => setIsWeekView((v) => !v)}
          >
            <i className="fa-solid fa-calendar-week" />
          </button>

          {/* Month navigation */}
          {!isWeekView && (
            <button className="btn" onClick={handlePrevMonth}>
              <i className="fa-solid fa-chevron-left" />
            </button>
          )}

          {!isWeekView && (
            <button className="btn" onClick={handleNextMonth}>
              <i className="fa-solid fa-chevron-right" />
            </button>
          )}
        </div>
      </div>

      {/* ---------- BODY ---------- */}
      <div className="body">
        {/* ===== MONTH VIEW ===== */}
        {!isWeekView && (
          <>
            <div className="cal-grid" id="dowRow">
              {["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].map((d) => (
                <div key={d} className="dow">
                  {d}
                </div>
              ))}
            </div>

            <div className="cal-grid" id="calGrid">
              {days.map((day, i) =>
                day.type === "blank" ? (
                  <div key={`b-${i}`} />
                ) : (
                  <button
                    key={isoDate(day.date)}
                    className={`day ${day.isSelected ? "selected" : ""}`}
                    onClick={() => handleDayClick(day.date)}
                  >
                    <div
                      className="row"
                      style={{ justifyContent: "space-between" }}
                    >
                      <span className="dnum">{day.day}</span>
                      <span className="track">{day.track}</span>
                    </div>
                    <div className="bar">
                      <span style={{ width: `${day.progress}%` }} />
                    </div>
                  </button>
                )
              )}
            </div>
          </>
        )}

        {/* ===== WEEK VIEW ===== */}
        {isWeekView && (
          <>
            <div style={{ display: "flex", gap: 8, marginBottom: 12 }}>
              <button
                className="btn"
                onClick={() =>
                  setCurrentWeekStart(addDays(currentWeekStart, -7))
                }
              >
                <i className="fa-solid fa-chevron-left" /> Prev
              </button>

              <span style={{ flex: 1, textAlign: "center", fontWeight: 600 }} />

              <button
                className="btn"
                onClick={() =>
                  setCurrentWeekStart(addDays(currentWeekStart, 7))
                }
              >
                Next <i className="fa-solid fa-chevron-right" />
              </button>
            </div>

            <div
              style={{
                display: "grid",
                gridTemplateColumns: "repeat(7,1fr)",
                gap: 8,
              }}
            >
              {weekDays.map((day) => (
                <button
                  key={isoDate(day.date)}
                  className={`day ${day.isSelected ? "selected" : ""}`}
                  onClick={() => onDateSelect(day.date)}
                >
                  <div
                    className="row"
                    style={{ justifyContent: "space-between" }}
                  >
                    <span className="">{day.label}</span>
                    <span className="dnum">{day.day}</span>
                  </div>
                  <p className="track text-center" style={{fontSize:"11px"}}>{day.track}</p>
                  <div className="bar">
                    <span style={{ width: `${day.progress}%` }} />
                  </div>
                </button>
              ))}
            </div>
          </>
        )}
      </div>
    </div>
  );
}
