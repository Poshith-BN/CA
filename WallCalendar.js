import { useState, useEffect, useRef } from "react";

const MONTH_IMAGES = {
  0: { url: "https://images.unsplash.com/photo-1516912481808-3406841bd33c?w=800&q=80", label: "January — Arctic Silence", palette: { bg: "#0f1923", paper: "#1a2535", accent: "#7eb8d4", accentDark: "#4a90b8", text: "#e8f4f8", muted: "#6a8fa3", ring: "#7eb8d4" } },
  1: { url: "https://images.unsplash.com/photo-1519681393784-d120267933ba?w=800&q=80", label: "February — Midnight Snow", palette: { bg: "#1a1025", paper: "#251535", accent: "#c084fc", accentDark: "#9333ea", text: "#f3e8ff", muted: "#a78bca", ring: "#c084fc" } },
  2: { url: "https://images.unsplash.com/photo-1462275646964-a0e3386b89fa?w=800&q=80", label: "March — Bloom", palette: { bg: "#0d1f15", paper: "#152b1e", accent: "#6ee7b7", accentDark: "#10b981", text: "#ecfdf5", muted: "#6aad8f", ring: "#6ee7b7" } },
  3: { url: "https://images.unsplash.com/photo-1490750967868-88df5691cc14?w=800&q=80", label: "April — Cherry Blossom", palette: { bg: "#1f0d16", paper: "#2e1520", accent: "#f9a8d4", accentDark: "#ec4899", text: "#fdf2f8", muted: "#c084a0", ring: "#f9a8d4" } },
  4: { url: "https://images.unsplash.com/photo-1508739773434-c26b3d09e071?w=800&q=80", label: "May — Golden Fields", palette: { bg: "#1c1608", paper: "#2a2010", accent: "#fcd34d", accentDark: "#f59e0b", text: "#fffbeb", muted: "#b08d3c", ring: "#fcd34d" } },
  5: { url: "https://images.unsplash.com/photo-1507525428034-b723cf961d3e?w=800&q=80", label: "June — Azure Coast", palette: { bg: "#061525", paper: "#0d2035", accent: "#38bdf8", accentDark: "#0284c7", text: "#f0f9ff", muted: "#5a9fbe", ring: "#38bdf8" } },
  6: { url: "https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=800&q=80", label: "July — Summit", palette: { bg: "#0f1c0a", paper: "#182a10", accent: "#86efac", accentDark: "#22c55e", text: "#f0fdf4", muted: "#5a9e72", ring: "#86efac" } },
  7: { url: "https://images.unsplash.com/photo-1504701954957-2010ec3bcec1?w=800&q=80", label: "August — Harvest Dusk", palette: { bg: "#1c0f00", paper: "#2a1800", accent: "#fb923c", accentDark: "#ea580c", text: "#fff7ed", muted: "#b07040", ring: "#fb923c" } },
  8: { url: "https://images.unsplash.com/photo-1508739773434-c26b3d09e071?w=800&q=80", label: "September — Ember", palette: { bg: "#1a0f00", paper: "#271600", accent: "#fbbf24", accentDark: "#d97706", text: "#fffbeb", muted: "#a07830", ring: "#fbbf24" } },
  9: { url: "https://images.unsplash.com/photo-1508739773434-c26b3d09e071?w=800&q=80", label: "October — Crimson Fall", palette: { bg: "#1a0800", paper: "#281200", accent: "#f87171", accentDark: "#dc2626", text: "#fef2f2", muted: "#b06060", ring: "#f87171" } },
  10: { url: "https://images.unsplash.com/photo-1477601263568-180e2c6d046e?w=800&q=80", label: "November — Fog", palette: { bg: "#111318", paper: "#1a1e25", accent: "#94a3b8", accentDark: "#64748b", text: "#f1f5f9", muted: "#6e7f90", ring: "#94a3b8" } },
  11: { url: "https://images.unsplash.com/photo-1512389142860-9c449e58a543?w=800&q=80", label: "December — Frost & Fire", palette: { bg: "#050d1a", paper: "#0a1528", accent: "#a5f3fc", accentDark: "#06b6d4", text: "#ecfeff", muted: "#5a9eb0", ring: "#a5f3fc" } },
};

const DAYS = ["SUN", "MON", "TUE", "WED", "THU", "FRI", "SAT"];
const MONTHS = ["January","February","March","April","May","June","July","August","September","October","November","December"];

const HOLIDAYS = {
  "1-1": "New Year's Day",
  "2-14": "Valentine's Day",
  "3-17": "St. Patrick's Day",
  "7-4": "Independence Day",
  "10-31": "Halloween",
  "11-11": "Veterans Day",
  "12-25": "Christmas",
  "12-31": "New Year's Eve",
};

function getKey(y, m, d) { return `${y}-${m+1}-${d}`; }
function holidayKey(m, d) { return `${m+1}-${d}`; }

function getDaysInMonth(year, month) {
  return new Date(year, month + 1, 0).getDate();
}
function getFirstDay(year, month) {
  return new Date(year, month, 1).getDay();
}

export default function WallCalendar() {
  const today = new Date();
  const [viewYear, setViewYear] = useState(today.getFullYear());
  const [viewMonth, setViewMonth] = useState(today.getMonth());
  const [rangeStart, setRangeStart] = useState(null);
  const [rangeEnd, setRangeEnd] = useState(null);
  const [hoverDate, setHoverDate] = useState(null);
  const [notes, setNotes] = useState({});
  const [noteInput, setNoteInput] = useState("");
  const [activeNote, setActiveNote] = useState(null);
  const [isFlipping, setIsFlipping] = useState(false);
  const [flipDir, setFlipDir] = useState("next");
  const [imageLoaded, setImageLoaded] = useState(false);
  const [showNotePanel, setShowNotePanel] = useState(false);
  const noteRef = useRef(null);

  const monthData = MONTH_IMAGES[viewMonth];
  const p = monthData.palette;

  const daysInMonth = getDaysInMonth(viewYear, viewMonth);
  const firstDay = getFirstDay(viewYear, viewMonth);

  function changeMonth(dir) {
    setFlipDir(dir > 0 ? "next" : "prev");
    setIsFlipping(true);
    setImageLoaded(false);
    setTimeout(() => {
      setViewMonth(prev => {
        const nm = prev + dir;
        if (nm > 11) { setViewYear(y => y + 1); return 0; }
        if (nm < 0) { setViewYear(y => y - 1); return 11; }
        return nm;
      });
      setIsFlipping(false);
    }, 380);
  }

  function handleDayClick(day) {
    const clicked = new Date(viewYear, viewMonth, day);
    if (!rangeStart || (rangeStart && rangeEnd)) {
      setRangeStart(clicked);
      setRangeEnd(null);
      setActiveNote(getKey(viewYear, viewMonth, day));
      setNoteInput(notes[getKey(viewYear, viewMonth, day)] || "");
      setShowNotePanel(true);
    } else {
      if (clicked < rangeStart) {
        setRangeEnd(rangeStart);
        setRangeStart(clicked);
      } else {
        setRangeEnd(clicked);
      }
      setShowNotePanel(true);
    }
  }

  function saveNote() {
    if (activeNote) {
      setNotes(prev => ({ ...prev, [activeNote]: noteInput }));
    }
  }

  function isInRange(day) {
    const d = new Date(viewYear, viewMonth, day);
    const end = rangeEnd || (hoverDate && rangeStart && !rangeEnd ? hoverDate : null);
    if (!rangeStart || !end) return false;
    const s = rangeStart < end ? rangeStart : end;
    const e = rangeStart < end ? end : rangeStart;
    return d > s && d < e;
  }

  function isStart(day) {
    if (!rangeStart) return false;
    return rangeStart.getFullYear() === viewYear && rangeStart.getMonth() === viewMonth && rangeStart.getDate() === day;
  }

  function isEnd(day) {
    if (!rangeEnd) return false;
    return rangeEnd.getFullYear() === viewYear && rangeEnd.getMonth() === viewMonth && rangeEnd.getDate() === day;
  }

  function isToday(day) {
    return today.getFullYear() === viewYear && today.getMonth() === viewMonth && today.getDate() === day;
  }

  function isHover(day) {
    return hoverDate && hoverDate.getFullYear() === viewYear && hoverDate.getMonth() === viewMonth && hoverDate.getDate() === day;
  }

  const cells = [];
  for (let i = 0; i < firstDay; i++) cells.push(null);
  for (let d = 1; d <= daysInMonth; d++) cells.push(d);

  const rangeLabel = rangeStart
    ? rangeEnd
      ? `${rangeStart.toLocaleDateString("en-US",{month:"short",day:"numeric"})} – ${rangeEnd.toLocaleDateString("en-US",{month:"short",day:"numeric"})}`
      : rangeStart.toLocaleDateString("en-US",{month:"short",day:"numeric",year:"numeric"})
    : null;

  return (
    <>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Playfair+Display:wght@400;700;900&family=DM+Mono:wght@300;400;500&family=Cormorant+Garamond:ital,wght@0,300;0,600;1,300;1,600&display=swap');

        *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }

        .cal-root {
          --bg: ${p.bg};
          --paper: ${p.paper};
          --accent: ${p.accent};
          --accent-dark: ${p.accentDark};
          --text: ${p.text};
          --muted: ${p.muted};
          --ring: ${p.ring};
          min-height: 100vh;
          background: var(--bg);
          display: flex;
          align-items: center;
          justify-content: center;
          padding: 24px 16px;
          font-family: 'DM Mono', monospace;
          transition: background 0.6s ease, --paper 0.6s ease;
        }

        .cal-wrapper {
          width: 100%;
          max-width: 1100px;
          background: var(--paper);
          border-radius: 4px;
          overflow: hidden;
          box-shadow: 0 40px 80px rgba(0,0,0,0.6), 0 0 0 1px rgba(255,255,255,0.04);
          display: grid;
          grid-template-columns: 1fr 1fr;
          grid-template-rows: auto 1fr;
          min-height: 600px;
          position: relative;
        }

        /* Binding holes */
        .binding {
          position: absolute;
          top: 0; left: 0; right: 0;
          height: 28px;
          background: var(--bg);
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 80px;
          z-index: 10;
          grid-column: 1 / -1;
        }
        .hole {
          width: 18px;
          height: 18px;
          border-radius: 50%;
          background: var(--paper);
          border: 2px solid rgba(255,255,255,0.15);
          box-shadow: inset 0 2px 4px rgba(0,0,0,0.5);
        }
        .ring {
          width: 14px;
          height: 14px;
          border-radius: 50%;
          border: 3px solid var(--ring);
          opacity: 0.7;
          animation: ringGlow 3s ease-in-out infinite alternate;
        }
        @keyframes ringGlow {
          from { opacity: 0.4; box-shadow: none; }
          to { opacity: 0.9; box-shadow: 0 0 8px var(--ring); }
        }

        /* Image panel */
        .img-panel {
          grid-column: 1;
          grid-row: 1 / 3;
          position: relative;
          overflow: hidden;
          min-height: 500px;
        }
        .img-panel img {
          width: 100%;
          height: 100%;
          object-fit: cover;
          display: block;
          filter: brightness(0.75) saturate(1.1);
          transition: opacity 0.4s ease, filter 0.6s ease;
        }
        .img-overlay {
          position: absolute;
          inset: 0;
          background: linear-gradient(to bottom, rgba(0,0,0,0.1) 0%, rgba(0,0,0,0.55) 100%);
        }
        .img-label {
          position: absolute;
          bottom: 24px;
          left: 24px;
          right: 24px;
          color: rgba(255,255,255,0.9);
          font-family: 'Cormorant Garamond', serif;
          font-size: 13px;
          font-style: italic;
          letter-spacing: 0.08em;
          text-shadow: 0 1px 8px rgba(0,0,0,0.8);
        }

        .flip-animation {
          animation: ${flipDir === 'next' ? 'flipPageNext' : 'flipPagePrev'} 0.38s ease-in-out;
        }
        @keyframes flipPageNext {
          0% { transform: perspective(1200px) rotateY(0deg); opacity: 1; }
          50% { transform: perspective(1200px) rotateY(-90deg); opacity: 0.3; }
          100% { transform: perspective(1200px) rotateY(0deg); opacity: 1; }
        }
        @keyframes flipPagePrev {
          0% { transform: perspective(1200px) rotateY(0deg); opacity: 1; }
          50% { transform: perspective(1200px) rotateY(90deg); opacity: 0.3; }
          100% { transform: perspective(1200px) rotateY(0deg); opacity: 1; }
        }

        /* Calendar panel */
        .cal-panel {
          grid-column: 2;
          grid-row: 1;
          padding: 40px 28px 24px;
          display: flex;
          flex-direction: column;
          gap: 20px;
        }

        .cal-header {
          display: flex;
          align-items: center;
          justify-content: space-between;
        }
        .month-title {
          font-family: 'Playfair Display', serif;
          font-size: clamp(26px, 3.5vw, 38px);
          font-weight: 900;
          color: var(--text);
          line-height: 1;
          letter-spacing: -0.02em;
        }
        .year-text {
          font-family: 'DM Mono', monospace;
          font-size: 12px;
          color: var(--muted);
          margin-top: 4px;
          letter-spacing: 0.15em;
        }
        .nav-btn {
          background: transparent;
          border: 1px solid rgba(255,255,255,0.1);
          color: var(--muted);
          width: 36px;
          height: 36px;
          border-radius: 50%;
          cursor: pointer;
          font-size: 16px;
          display: flex;
          align-items: center;
          justify-content: center;
          transition: all 0.2s;
        }
        .nav-btn:hover {
          border-color: var(--accent);
          color: var(--accent);
          background: rgba(255,255,255,0.04);
        }

        /* Days grid */
        .day-headers {
          display: grid;
          grid-template-columns: repeat(7, 1fr);
          gap: 2px;
          margin-bottom: 4px;
        }
        .day-header {
          text-align: center;
          font-size: 9px;
          letter-spacing: 0.12em;
          color: var(--muted);
          padding: 4px 0;
          font-family: 'DM Mono', monospace;
        }
        .day-header:first-child { color: #ef4444; }
        .day-header:last-child { color: #94a3b8; }

        .days-grid {
          display: grid;
          grid-template-columns: repeat(7, 1fr);
          gap: 3px;
        }

        .day-cell {
          aspect-ratio: 1;
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          border-radius: 3px;
          cursor: pointer;
          position: relative;
          transition: all 0.15s ease;
          font-family: 'DM Mono', monospace;
          font-size: clamp(11px, 1.4vw, 14px);
          color: var(--text);
          font-weight: 400;
        }
        .day-cell:hover:not(.empty) {
          background: rgba(255,255,255,0.06);
        }
        .day-cell.empty { cursor: default; }
        .day-cell.today {
          font-weight: 500;
          color: var(--accent);
        }
        .day-cell.today::after {
          content: '';
          position: absolute;
          bottom: 3px;
          width: 3px;
          height: 3px;
          border-radius: 50%;
          background: var(--accent);
        }
        .day-cell.range-start, .day-cell.range-end {
          background: var(--accent) !important;
          color: var(--bg) !important;
          font-weight: 500;
          border-radius: 3px;
        }
        .day-cell.in-range {
          background: rgba(255,255,255,0.07);
          border-radius: 0;
        }
        .day-cell.in-range-start-edge { border-radius: 3px 0 0 3px; }
        .day-cell.in-range-end-edge { border-radius: 0 3px 3px 0; }
        .day-cell.has-note::before {
          content: '';
          position: absolute;
          top: 3px;
          right: 3px;
          width: 4px;
          height: 4px;
          border-radius: 50%;
          background: var(--accent);
          opacity: 0.8;
        }
        .day-cell.holiday {
          color: var(--accent);
          opacity: 0.85;
        }
        .holiday-tooltip {
          position: absolute;
          bottom: calc(100% + 6px);
          left: 50%;
          transform: translateX(-50%);
          background: rgba(0,0,0,0.85);
          color: #fff;
          font-size: 9px;
          white-space: nowrap;
          padding: 3px 7px;
          border-radius: 3px;
          pointer-events: none;
          opacity: 0;
          transition: opacity 0.15s;
          z-index: 100;
          font-family: 'DM Mono', monospace;
        }
        .day-cell:hover .holiday-tooltip { opacity: 1; }
        .day-num { position: relative; z-index: 1; line-height: 1; }

        /* Notes panel */
        .notes-panel {
          grid-column: 2;
          grid-row: 2;
          padding: 0 28px 28px;
          display: flex;
          flex-direction: column;
          gap: 10px;
        }
        .notes-divider {
          height: 1px;
          background: rgba(255,255,255,0.07);
          margin-bottom: 4px;
        }
        .notes-header {
          display: flex;
          align-items: center;
          justify-content: space-between;
        }
        .notes-title {
          font-family: 'Cormorant Garamond', serif;
          font-size: 11px;
          letter-spacing: 0.2em;
          text-transform: uppercase;
          color: var(--muted);
        }
        .range-badge {
          font-size: 10px;
          color: var(--accent);
          font-family: 'DM Mono', monospace;
          letter-spacing: 0.05em;
          background: rgba(255,255,255,0.04);
          padding: 2px 8px;
          border-radius: 20px;
          border: 1px solid rgba(255,255,255,0.08);
        }
        .notes-textarea {
          background: rgba(0,0,0,0.2);
          border: 1px solid rgba(255,255,255,0.07);
          border-radius: 3px;
          color: var(--text);
          font-family: 'Cormorant Garamond', serif;
          font-size: 15px;
          line-height: 1.6;
          padding: 10px 12px;
          resize: none;
          outline: none;
          min-height: 80px;
          transition: border-color 0.2s;
          width: 100%;
          flex: 1;
        }
        .notes-textarea:focus {
          border-color: rgba(255,255,255,0.18);
        }
        .notes-textarea::placeholder {
          color: rgba(255,255,255,0.18);
          font-style: italic;
        }
        .save-btn {
          align-self: flex-end;
          background: transparent;
          border: 1px solid var(--accent);
          color: var(--accent);
          font-family: 'DM Mono', monospace;
          font-size: 10px;
          letter-spacing: 0.15em;
          padding: 6px 16px;
          border-radius: 2px;
          cursor: pointer;
          transition: all 0.2s;
        }
        .save-btn:hover {
          background: var(--accent);
          color: var(--bg);
        }

        /* Saved notes list */
        .saved-notes {
          display: flex;
          flex-direction: column;
          gap: 6px;
          max-height: 100px;
          overflow-y: auto;
        }
        .saved-note {
          display: flex;
          gap: 8px;
          align-items: flex-start;
          font-size: 11px;
        }
        .saved-note-date {
          color: var(--accent);
          font-family: 'DM Mono', monospace;
          white-space: nowrap;
          min-width: 60px;
          font-size: 10px;
          margin-top: 1px;
        }
        .saved-note-text {
          color: var(--muted);
          font-family: 'Cormorant Garamond', serif;
          font-size: 13px;
          line-height: 1.4;
          overflow: hidden;
          display: -webkit-box;
          -webkit-line-clamp: 2;
          -webkit-box-orient: vertical;
        }

        /* Mobile */
        @media (max-width: 700px) {
          .cal-wrapper {
            grid-template-columns: 1fr;
            grid-template-rows: 200px auto auto;
          }
          .binding { display: none; }
          .img-panel {
            grid-column: 1;
            grid-row: 1;
            min-height: 200px;
          }
          .cal-panel {
            grid-column: 1;
            grid-row: 2;
            padding: 20px 16px 16px;
          }
          .notes-panel {
            grid-column: 1;
            grid-row: 3;
            padding: 0 16px 20px;
          }
          .day-cell { font-size: 12px; }
        }

        /* Scrollbar */
        .saved-notes::-webkit-scrollbar { width: 3px; }
        .saved-notes::-webkit-scrollbar-thumb { background: rgba(255,255,255,0.1); border-radius: 2px; }
      `}</style>

      <div className="cal-root" style={{ "--bg": p.bg, "--paper": p.paper, "--accent": p.accent, "--accent-dark": p.accentDark, "--text": p.text, "--muted": p.muted, "--ring": p.ring }}>
        <div className={`cal-wrapper ${isFlipping ? "flip-animation" : ""}`}>

          {/* Binding */}
          <div className="binding">
            {[0,1,2,3,4].map(i => (
              <div key={i} style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 3 }}>
                <div className="ring" style={{ animationDelay: `${i * 0.4}s` }} />
                <div className="hole" />
              </div>
            ))}
          </div>

          {/* Image panel */}
          <div className="img-panel">
            <img
              src={monthData.url}
              alt={monthData.label}
              onLoad={() => setImageLoaded(true)}
              style={{ opacity: imageLoaded ? 1 : 0 }}
            />
            <div className="img-overlay" />
            <div className="img-label">{monthData.label}</div>
          </div>

          {/* Calendar panel */}
          <div className="cal-panel" style={{ paddingTop: 48 }}>
            <div className="cal-header">
              <div>
                <div className="month-title">{MONTHS[viewMonth]}</div>
                <div className="year-text">{viewYear}</div>
              </div>
              <div style={{ display: "flex", gap: 8 }}>
                <button className="nav-btn" onClick={() => changeMonth(-1)}>‹</button>
                <button className="nav-btn" onClick={() => changeMonth(1)}>›</button>
              </div>
            </div>

            <div>
              <div className="day-headers">
                {DAYS.map(d => <div key={d} className="day-header">{d}</div>)}
              </div>
              <div className="days-grid">
                {cells.map((day, idx) => {
                  if (!day) return <div key={`e${idx}`} className="day-cell empty" />;
                  const hk = holidayKey(viewMonth, day);
                  const holiday = HOLIDAYS[hk];
                  const noteKey = getKey(viewYear, viewMonth, day);
                  const hasNote = notes[noteKey] && notes[noteKey].trim();
                  const inRange = isInRange(day);

                  return (
                    <div
                      key={day}
                      className={[
                        "day-cell",
                        isToday(day) ? "today" : "",
                        isStart(day) ? "range-start" : "",
                        isEnd(day) ? "range-end" : "",
                        inRange ? "in-range" : "",
                        hasNote ? "has-note" : "",
                        holiday ? "holiday" : "",
                      ].join(" ")}
                      onClick={() => handleDayClick(day)}
                      onMouseEnter={() => {
                        if (rangeStart && !rangeEnd) setHoverDate(new Date(viewYear, viewMonth, day));
                      }}
                      onMouseLeave={() => setHoverDate(null)}
                    >
                      <span className="day-num">{day}</span>
                      {holiday && <span className="holiday-tooltip">{holiday}</span>}
                    </div>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Notes panel */}
          <div className="notes-panel">
            <div className="notes-divider" />
            <div className="notes-header">
              <span className="notes-title">Notes</span>
              {rangeLabel && <span className="range-badge">{rangeLabel}</span>}
            </div>

            <textarea
              ref={noteRef}
              className="notes-textarea"
              value={noteInput}
              onChange={e => setNoteInput(e.target.value)}
              placeholder={rangeStart ? "Write a note for this date…" : "Select a date to add a note…"}
              rows={3}
            />

            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
              <div style={{ fontSize: 10, color: p.muted, fontFamily: "'DM Mono', monospace", letterSpacing: "0.08em" }}>
                {Object.keys(notes).filter(k => notes[k]).length} note{Object.keys(notes).filter(k => notes[k]).length !== 1 ? "s" : ""} this calendar
              </div>
              <button className="save-btn" onClick={saveNote} disabled={!activeNote}>SAVE NOTE</button>
            </div>

            {/* Saved notes list */}
            {Object.entries(notes).filter(([,v]) => v).length > 0 && (
              <div className="saved-notes">
                {Object.entries(notes).filter(([,v]) => v).slice(-5).reverse().map(([key, text]) => {
                  const parts = key.split("-");
                  const d = new Date(+parts[0], +parts[1]-1, +parts[2]);
                  return (
                    <div className="saved-note" key={key} onClick={() => { setActiveNote(key); setNoteInput(text); }}>
                      <span className="saved-note-date">{d.toLocaleDateString("en-US", { month:"short", day:"numeric" })}</span>
                      <span className="saved-note-text">{text}</span>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

        </div>
      </div>
    </>
  );
}
