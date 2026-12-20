"use client";
import { useState, useEffect, useRef, useCallback, useMemo } from "react";

export default function Notes({ date }) {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [notes, setNotes] = useState("");
  const [loading, setLoading] = useState(false);
  const textareaRef = useRef(null);

  // Format date as YYYY-MM-DD (local)
  const formattedDate = useMemo(() => {
    if (!date) return new Date().toLocaleDateString("en-CA");
    return date instanceof Date ? date.toLocaleDateString("en-CA") : date;
  }, [date]);

  // Fetch notes
  const fetchNotes = useCallback(async () => {
    if (!formattedDate || !isModalOpen) return;
    setLoading(true);
    try {
      const res = await fetch(`/api/notes?date=${formattedDate}`, {
        method: "GET",
      });
      const data = await res.json();
      setNotes(data?.note || "");
    } catch {
      console.warn("Could not fetch notes");
      setNotes("");
    } finally {
      setLoading(false);
    }
  }, [formattedDate, isModalOpen]);

  useEffect(() => {
    fetchNotes();
  }, [fetchNotes]);

  // Save notes
  const saveNotesToDB = useCallback(
    async (text) => {
      if (!formattedDate) return;
      try {
        const res = await fetch(`/api/notes`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ content: text, date: formattedDate }),
        });
        const data = await res.json();
        if (data.success) showNotification("Notes saved!");
        else showNotification(data.error || "Failed to save notes.");
      } catch (err) {
        console.warn("Could not save notes", err);
        showNotification("Server error while saving notes.");
      }
    },
    [formattedDate]
  );

  const handleSave = useCallback(() => saveNotesToDB(notes), [notes, saveNotesToDB]);

  const handleClear = useCallback(async () => {
    if (!formattedDate) return;
    if (confirm("Clear all notes?")) {
      setNotes("");
      await saveNotesToDB("");
    }
  }, [formattedDate, saveNotesToDB]);

  // Close modal on Escape
  useEffect(() => {
    const handleEscape = (e) => {
      if (e.key === "Escape" && isModalOpen) setIsModalOpen(false);
    };
    document.addEventListener("keydown", handleEscape);
    return () => document.removeEventListener("keydown", handleEscape);
  }, [isModalOpen]);

  // Focus textarea when modal opens
  useEffect(() => {
    if (isModalOpen) {
      // Delay focus to ensure DOM is ready after modal animation
      const timer = setTimeout(() => {
        if (textareaRef.current) {
          textareaRef.current.focus();
        }
      }, 200);
      return () => clearTimeout(timer);
    }
  }, [isModalOpen]);

  return (
    <>
      <button className="btn icon" onClick={() => setIsModalOpen(true)}>
        <i className="fa-regular fa-note-sticky"></i> Notes
      </button>

      {isModalOpen && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-[100] p-4 animate-in fade-in duration-300">
          <div className="notes-body rounded-3xl shadow-2xl w-full max-w-2xl max-h-[85vh] flex flex-col bg-white/10 backdrop-blur-2xl border border-white/20 overflow-hidden">
            {/* Header */}
            <div className="notes-head flex justify-between items-center p-6 border-b border-white/10 bg-white/5">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-amber-400/20 flex items-center justify-center text-amber-400">
                  <i className="fa-regular fa-note-sticky text-xl"></i>
                </div>
                <div>
                  <h2 className="text-xl font-bold text-white tracking-tight">Personal Notes</h2>
                  <p className="text-white/40 text-[10px] uppercase tracking-widest font-bold">Thoughts & Reminders</p>
                </div>
              </div>
              <button
                onClick={() => setIsModalOpen(false)}
                className="w-10 h-10 flex items-center justify-center rounded-full text-white/40 hover:text-white hover:bg-white/10 transition-all text-2xl cursor-pointer"
              >
                &times;
              </button>
            </div>

            {/* Body */}
            <div className="flex-1 p-6 overflow-hidden relative">
              {loading ? (
                <div className="flex flex-col items-center justify-center h-64 space-y-4">
                  <div className="w-8 h-8 border-2 border-amber-400/30 border-t-amber-400 rounded-full animate-spin"></div>
                  <p className="text-white/40 italic text-sm">Retrieving your thoughts...</p>
                </div>
              ) : (
                <div className="relative h-full group">
                  {/* Ruled Paper Effect Overlay */}
                  <div className="absolute inset-0 pointer-events-none border border-white/5 rounded-xl bg-[linear-gradient(rgba(255,255,255,0.05)_1px,transparent_1px)] bg-[size:100%_2rem] opacity-50"></div>
                  
                  <textarea
                    ref={textareaRef}
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    placeholder="Start typing your amazing ideas here..."
                    className="w-full h-full min-h-[300px] p-6 bg-white/5 text-white placeholder:text-white/20 rounded-xl resize-none focus:outline-none border border-white/10 focus:border-amber-400/30 transition-all leading-[2rem] font-medium selection:bg-amber-400/30"
                    style={{ 
                      scrollbarWidth: 'thin',
                      scrollbarColor: 'rgba(255,255,255,0.1) transparent'
                    }}
                  />
                </div>
              )}
            </div>

            {/* Footer */}
            <div className="flex justify-between items-center p-6 border-t border-white/10 bg-white/5">
              <button
                onClick={handleClear}
                className="px-5 py-2.5 border border-red-500/30 hover:bg-red-500/10 rounded-xl text-red-400 text-sm font-bold transition-all uppercase tracking-wider flex items-center gap-2 cursor-pointer"
              >
                <i className="fa-regular fa-trash-can"></i>
                Clear
              </button>
              
              <div className="flex items-center gap-3">
                <button
                  onClick={() => setIsModalOpen(false)}
                  className="px-5 py-2.5 text-white/60 hover:text-white text-sm font-bold transition-all uppercase tracking-wider cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  onClick={handleSave}
                  className="px-6 py-2.5 bg-gradient-to-r from-amber-400 to-orange-500 hover:from-amber-500 hover:to-orange-600 text-black text-sm font-black rounded-xl shadow-lg shadow-orange-500/20 transition-all uppercase tracking-wider flex items-center gap-2 cursor-pointer active:scale-95"
                >
                  <i className="fa-solid fa-cloud-arrow-up"></i>
                  Save Changes
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
}

// Simple notification fallback
function showNotification(message) {
  alert(message);
}
