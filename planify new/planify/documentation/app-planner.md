# app/planner/page.jsx - Planner Page Analysis

## Overview
The Planner page is the main dashboard where users view their personalized study plan, manage tasks, track progress, and access the AI chat. It combines calendar, task list, heatmap, and sidebar components.

---

## "use client" Directive

```javascript
"use client";
import { useState, useCallback, useEffect } from "react";
import Header from "@/components/Layout/Header";
import Sidebar from "@/components/Layout/Sidebar";
import Calendar from "@/components/Planner/Calender";
import TaskList from "@/components/Planner/TaskList";
import Heatmap from "@/components/Planner/Heatmap";
import ChatLayout from "@/components/Chat/ChatLayout";
import "./planner.css";
```

### Why Client-Side?
- State management (selectedDate, progressData, etc.)
- API fetching (useEffect)
- View switching (planner ↔ chat)
- LocalStorage interactions

---

## Theme CSS Imports

```javascript
import "../../styles/Themes/dark.css";
import "../../styles/Themes/light.css";
import "../../styles/Themes/ocean.css";
import "../../styles/Themes/forest.css";
import "../../styles/Themes/aurora.css";
import "../../styles/Themes/royal.css";
import "../../styles/Themes/cyber.css";
```

**Purpose**: Load theme-specific CSS files for the planner's appearance.

---

## Fallback Data Structures

```javascript
// Fallback curriculum in case API fails
const FALLBACK_CURRICULUM = {
  "Strategy / Review": [
    "Weekly review: wins/blockers",
    "Read: The Prince / Art of War",
    // ...
  ],
};

const FALLBACK_WEEK_RHYTHM = {
  0: "Strategy / Review",
  1: "Learning",
  2: "Practice",
  3: "Learning",
  4: "Practice",
  5: "Building",
  6: "Review",
};
```

### Purpose of Fallbacks

1. **API Failure**: If `/api/fetch-planner` fails, use default values
2. **Immediate Display**: Show something while loading
3. **Personalization**: Fallback is still personalized to user's goals

---

## Component State

```javascript
export default function Home() {
  const [selectedDate, setSelectedDate] = useState(new Date());
  const [progressData, setProgressData] = useState({
    completed: 0,
    percentage: 0,
    dayProgress: {},
  });
  const [weekRhythm, setWeekRhythm] = useState(FALLBACK_WEEK_RHYTHM);
  const [curriculum, setCurriculum] = useState(FALLBACK_CURRICULUM);
  const [loading, setLoading] = useState(true);
  const [summary, setSummary] = useState("");
  const [formData, setFormData] = useState(null);
  const [createdAt, setCreatedAt] = useState(null);
  const [activeView, setActiveView] = useState("planner"); // 'planner' or 'chat'
```

### State Variables

| Variable | Initial | Purpose |
|----------|---------|---------|
| **selectedDate** | `new Date()` | Currently selected calendar date |
| **progressData** | `{completed: 0, percentage: 0, dayProgress: {}}` | Overall progress stats |
| **weekRhythm** | `FALLBACK_WEEK_RHYTHM` | Day of week → track mapping |
| **curriculum** | `FALLBACK_CURRICULUM` | Track → weekly topics mapping |
| **loading** | `true` | Initial loading state |
| **summary** | `""` | AI-generated plan summary |
| **formData** | `null` | User's original form submission |
| **createdAt** | `null` | Plan creation timestamp |
| **activeView** | `"planner"` | Current view mode |

---

## Data Fetching (useEffect)

```javascript
useEffect(() => {
  const fetchPlanner = async () => {
    try {
      const res = await fetch("/api/fetch-planner");
      const data = await res.json();

      if (data.weekRhythm && data.curriculum) {
        setWeekRhythm(data.weekRhythm);
        setCurriculum(data.curriculum);
        setSummary(data.summary || "");
        setFormData(data.formData || null);
        setCreatedAt(data.createdAt || null);
      }
    } catch (error) {
      console.error("Error fetching planner:", error);
    } finally {
      setLoading(false);
    }
  };

  fetchPlanner();
}, []);
```

### Fetch Flow

```
Component mounts
       ↓
useEffect triggers (empty deps [])
       ↓
fetchPlanner()
       ↓
GET /api/fetch-planner
       ↓
    ┌──────────┬──────────┐
    │  res.ok  │ !res.ok  │
    ↓          ↓          ↓
  Update     Error      No update
  state      logged     (use fallbacks)
       ↓
setLoading(false)
       ↓
Render planner view
```

---

## handleProgressUpdate Callback

```javascript
  const handleProgressUpdate = useCallback((progress) => {
    setProgressData(progress);
  }, []);
```

**Purpose**: Receive progress updates from TaskList component and update state.

---

## View Switching Logic

```javascript
  // If chat view is active, show chat with header for navigation
  if (activeView === "chat") {
    return (
      <div style={{ maxWidth: "100%", margin: 0, padding: 0 }}>
        <Header formData={formData} activeView={activeView} onViewChange={setActiveView} />
        <div style={{ height: "calc(100vh - 80px)" }}>
          <ChatLayout />
        </div>
      </div>
    );
  }
```

### View Structure

| View | Component | Height |
|------|-----------|--------|
| **planner** | Header + Calendar + TaskList + Sidebar + Heatmap | auto |
| **chat** | Header + ChatLayout | calc(100vh - 80px) |

---

## Planner View Structure

```javascript
  // Planner view
  return (
    <div className="app">
      <Header formData={formData} activeView={activeView} onViewChange={setActiveView} />
      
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
            <div style={{
              margin: '16px 16px 0',
              padding: '16px 20px',
              background: 'rgba(255,255,255,0.08)',
              borderRadius: '16px',
              border: '1px solid rgba(255,255,255,0.15)',
              backdropFilter: 'blur(12px)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              flexWrap: 'wrap',
              gap: '12px'
            }}>
              {/* Focus area badges */}
              <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                {/* Icon + Title */}
              </div>
              <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
                <span style={{ padding: '6px 14px', borderRadius: '20px', background: 'linear-gradient(135deg, #7c3aed, #a855f7)', ... }}>
                  {formData.focusArea}
                </span>
                <span style={{ ... }}>
                  {formData.currentSkill}
                </span>
                <span style={{ ... }}>
                  {formData.duration} year{formData.duration !== '1' ? 's' : ''} plan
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
          </div>

          <Heatmap progressData={progressData} />
        </>
      )}
    </div>
  );
```

---

## Component Hierarchy

```
<div className="app">  (planner.css)
  │
  ├── <Header />                    (navigation + view toggle)
  │
  ├── {loading ? (
  │     <LoadingSpinner />
  │   ) : (
  │   <>
  │
  │     {/* Personalized Plan Header */}
  │     <div>Focus Area Badges</div>
  │
  │     {/* Summary */}
  │     <div>AI Summary Text</div>
  │
  │     <div className="grid">
  │       <div className="col">
  │         │
  │         ├── <Calendar />
  │         │     Props:
  │         │     - selectedDate
  │         │     - onDateSelect
  │         │     - dayProgress
  │         │     - weekRhythm
  │         │     - curriculum
  │         │     - startDate
  │         │
  │         └── <TaskList />
  │               Props:
  │               - selectedDate
  │               - onProgressUpdate
  │               - weekRhythm
  │               - curriculum
  │               - formData
  │
  │       <Sidebar />
  │             Props:
  │             - progressData
  │             - formData
  │
  │     <Heatmap />
  │           Props:
  │           - progressData
  │
  └── </>
  )
</div>
```

---

## Data Flow Between Components

### To Calendar
| Prop | Source | Purpose |
|------|--------|---------|
| selectedDate | state | Currently selected date |
| onDateSelect | setSelectedDate | Update selected date |
| dayProgress | progressData.dayProgress | Completion per day |
| weekRhythm | state | Day → track mapping |
| curriculum | state | Track → topics mapping |
| startDate | createdAt | Plan start date |

### To TaskList
| Prop | Source | Purpose |
|------|--------|---------|
| selectedDate | state | Generate tasks for date |
| onProgressUpdate | handleProgressUpdate | Receive progress updates |
| weekRhythm | state | Determine track for day |
| curriculum | state | Get weekly topics |
| formData | state | Personalize tasks |

### To Heatmap
| Prop | Source | Purpose |
|------|--------|---------|
| progressData | state | Show completion levels |

---

## CSS Grid Layout

```css
.grid {
  display: grid;
  grid-template-columns: 1fr;
  gap: 16px;
}

@media (min-width: 1024px) {
  .grid {
    grid-template-columns: 2fr 1fr;
  }
}
```

### Responsive Breakpoints

| Screen | Columns | Column Sizes |
|--------|---------|--------------|
| **< 1024px** | 1 | 100% |
| **≥ 1024px** | 2 | 2/3 + 1/3 |

---

## Summary

The Planner page orchestrates multiple sub-components to display a personalized study plan:

1. **Fetches** user data from `/api/fetch-planner`
2. **Displays** personalized header with badges
3. **Shows** AI-generated summary text
4. **Renders** calendar with progress indicators
5. **Lists** daily tasks based on curriculum
6. **Tracks** progress in sidebar
7. **Visualizes** activity in heatmap
8. **Switches** between planner and chat views

### Key State Flow

```
API Response
    │
    ├── weekRhythm ──────→ Calendar ──→ Day track display
    │
    ├── curriculum ─────→ TaskList ──→ Weekly topics
    │
    ├── formData ────────→ TaskList ──→ Task personalization
    │                   → Header ─────→ Badge display
    │
    └── progressData ───→ Sidebar ────→ Progress bar
                    ──→ Heatmap ────→ Activity levels
```

---

*This file is the central hub of the planning experience.*
