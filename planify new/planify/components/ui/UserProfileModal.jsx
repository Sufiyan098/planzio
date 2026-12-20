"use client";

import React from 'react';

export default function UserProfileModal({ isOpen, onClose, formData }) {
  if (!isOpen) return null;

  // Helper to capitalize words
  const formatText = (text) => {
    if (!text || text === "Not set" || text === "Not specified") return text;
    return text.split(' ').map(word => word.charAt(0).toUpperCase() + word.slice(1).toLowerCase()).join(' ');
  };

  const userFocusArea = formatText(formData?.focusArea || "Not set");
  const userSkillLevel = formatText(formData?.currentSkill || "Not set");
  const userLearningGoal = formatText(formData?.learningGoals || "Not specified");
  const userBuildingProject = formatText(formData?.buildingProjects || "Not specified");
  const userTimeAllocation = formData?.timeAllocation || "10";
  const userDuration = formData?.duration || "1";
  const userStrengths = formatText(formData?.strengths || "");
  const userWeaknesses = formatText(formData?.weaknesses || "");

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
      {/* Backdrop */}
      <div 
        className="absolute inset-0 bg-black/60 backdrop-blur-sm"
        onClick={onClose}
      />
      
      {/* Modal Content */}
      <div className="relative w-full max-w-md bg-white/10 backdrop-blur-xl border border-white/20 rounded-3xl overflow-hidden shadow-2xl animate-in fade-in zoom-in duration-300">
        {/* Header */}
        <div className="relative h-32 bg-gradient-to-br from-violet-600/40 to-fuchsia-600/40 flex items-end p-6">
           <button 
            onClick={onClose}
            className="absolute top-4 right-4 w-8 h-8 flex items-center justify-center rounded-full bg-black/20 text-white hover:bg-black/40 transition-colors"
          >
            <i className="fa-solid fa-times"></i>
          </button>
          
          <div className="flex items-center gap-4">
            <div className="w-16 h-16 rounded-2xl bg-zinc-900 border-2 border-white/20 flex items-center justify-center text-3xl text-white shadow-xl">
              <i className="fa-regular fa-user"></i>
            </div>
            <div>
              <h2 className="text-xl font-bold text-white tracking-tight">User Profile</h2>
              <p className="text-white/60 text-xs font-medium uppercase tracking-wider">Your Learning Identity</p>
            </div>
          </div>
        </div>

        <div className="p-6 space-y-6">
          {/* Main Info */}
          <div className="grid grid-cols-2 gap-4">
            <div className="p-4 rounded-2xl bg-white/5 border border-white/10">
              <p className="text-[10px] text-white/40 font-bold uppercase tracking-widest mb-1">Focus Area</p>
              <p className="text-sm font-semibold text-violet-300">{userFocusArea}</p>
            </div>
            <div className="p-4 rounded-2xl bg-white/5 border border-white/10">
              <p className="text-[10px] text-white/40 font-bold uppercase tracking-widest mb-1">Level</p>
              <p className="text-sm font-semibold text-emerald-300">{userSkillLevel}</p>
            </div>
          </div>

          {/* Stats */}
          <div className="flex items-center justify-around py-2">
            <div className="text-center">
              <p className="text-2xl font-bold text-white">{userTimeAllocation}h</p>
              <p className="text-[9px] text-white/40 font-bold uppercase">Weekly Commitment</p>
            </div>
            <div className="w-px h-8 bg-white/10" />
            <div className="text-center">
              <p className="text-2xl font-bold text-white">{userDuration}y</p>
              <p className="text-[9px] text-white/40 font-bold uppercase">Plan Duration</p>
            </div>
          </div>

          {/* Details */}
          <div className="space-y-4">
            <div>
              <p className="text-[10px] text-white/40 font-bold uppercase tracking-widest mb-2">Learning Goal</p>
              <p className="text-sm text-white/80 leading-relaxed bg-white/5 p-3 rounded-xl border border-white/5 italic">
                "{userLearningGoal}"
              </p>
            </div>
            
            {userBuildingProject !== "Not Specified" && (
              <div>
                <p className="text-[10px] text-white/40 font-bold uppercase tracking-widest mb-2">Building Project</p>
                <div className="flex items-center gap-2 text-sm text-white/90 bg-white/5 p-3 rounded-xl border border-white/5">
                  <i className="fa-solid fa-cube text-fuchsia-400"></i>
                  {userBuildingProject}
                </div>
              </div>
            )}
          </div>

          {/* Strengths & Weaknesses */}
          {(userStrengths || userWeaknesses) && (
            <div className="grid grid-cols-2 gap-4 pt-4 border-t border-white/10">
              {userStrengths && (
                <div>
                  <p className="text-[10px] text-white/40 font-bold uppercase tracking-widest mb-1">Strengths</p>
                  <p className="text-xs text-emerald-400/80">{userStrengths}</p>
                </div>
              )}
              {userWeaknesses && (
                <div>
                  <p className="text-[10px] text-white/40 font-bold uppercase tracking-widest mb-1">Challenges</p>
                  <p className="text-xs text-orange-400/80">{userWeaknesses}</p>
                </div>
              )}
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="p-4 bg-white/5 text-center">
          <button 
            onClick={onClose}
            className="text-xs font-bold text-white/40 hover:text-white transition-colors uppercase tracking-[0.2em]"
          >
            Dismiss
          </button>
        </div>
      </div>
    </div>
  );
}
