"use client";

import { motion, AnimatePresence } from "framer-motion";
import { useAppStore } from "@/lib/store";
import { useState, useEffect } from "react";

export default function SettingsModal({ isOpen, onClose }) {
  const { aiConfig, setAiConfig } = useAppStore();
  const [localConfig, setLocalConfig] = useState(aiConfig);

  useEffect(() => {
    setLocalConfig(aiConfig);
  }, [aiConfig, isOpen]);

  const handleSave = () => {
    setAiConfig(localConfig);
    onClose();
  };

  if (!isOpen) return null;

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
          className="absolute inset-0 bg-black/60 backdrop-blur-sm"
        />
        
        <motion.div
          initial={{ opacity: 0, scale: 0.95, y: 20 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.95, y: 20 }}
          className="relative w-full max-w-lg bg-[#111] border border-white/10 rounded-3xl shadow-2xl overflow-hidden"
        >
          <div className="p-8">
            <div className="flex justify-between items-center mb-8">
              <h2 className="text-2xl font-bold text-white flex items-center gap-3">
                <i className="fas fa-cog text-cyan-400"></i>
                AI Configuration
              </h2>
              <button onClick={onClose} className="text-gray-500 hover:text-white transition-colors">
                <i className="fas fa-times text-xl"></i>
              </button>
            </div>

            <div className="space-y-6">
              {/* Provider Selection */}
              <div>
                <label className="block text-sm font-medium text-gray-400 mb-3">AI Provider</label>
                <div className="grid grid-cols-4 gap-3">
                  {['default', 'custom', 'ollama', 'gemini'].map((p) => (
                    <button
                      key={p}
                      onClick={() => setLocalConfig({ ...localConfig, provider: p })}
                      className={`py-3 px-2 rounded-xl border text-xs font-semibold transition-all ${
                        localConfig.provider === p
                          ? "bg-cyan-500/10 border-cyan-500 text-cyan-400 shadow-[0_0_15px_rgba(6,182,212,0.1)]"
                          : "bg-white/5 border-white/10 text-gray-500 hover:border-white/20"
                      }`}
                    >
                      {p.toUpperCase()}
                    </button>
                  ))}
                </div>
              </div>

              {localConfig.provider !== 'default' && (
                <motion.div
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: 'auto' }}
                  className="space-y-4 pt-2"
                >
                  {(localConfig.provider === 'custom' || localConfig.provider === 'gemini') && (
                    <div>
                      <label className="block text-sm font-medium text-gray-400 mb-2">
                        {localConfig.provider === 'gemini' ? 'Google AI Studio API Key' : 'OpenAI-Compatible API Key'}
                      </label>
                      <input
                        type="password"
                        value={localConfig.apiKey}
                        onChange={(e) => setLocalConfig({ ...localConfig, apiKey: e.target.value })}
                        placeholder={localConfig.provider === 'gemini' ? "Paste your key here" : "sk-..."}
                        className="w-full bg-white/5 border border-white/10 rounded-xl py-3 px-4 text-white focus:outline-none focus:border-cyan-500/50 transition-colors"
                      />
                    </div>
                  )}

                  {localConfig.provider !== 'gemini' && (
                    <div>
                      <label className="block text-sm font-medium text-gray-400 mb-2">
                        {localConfig.provider === 'ollama' ? 'Ollama Base URL' : 'API Base URL'}
                      </label>
                      <input
                        type="text"
                        value={localConfig.baseUrl}
                        onChange={(e) => setLocalConfig({ ...localConfig, baseUrl: e.target.value })}
                        placeholder={localConfig.provider === 'ollama' ? "http://localhost:11434" : "https://api.openai.com/v1"}
                        className="w-full bg-white/5 border border-white/10 rounded-xl py-3 px-4 text-white focus:outline-none focus:border-cyan-500/50 transition-colors"
                      />
                    </div>
                  )}

                  <div>
                    <label className="block text-sm font-medium text-gray-400 mb-2">Model Name</label>
                    <input
                      type="text"
                      value={localConfig.model}
                      onChange={(e) => setLocalConfig({ ...localConfig, model: e.target.value })}
                      placeholder={
                        localConfig.provider === 'ollama' ? "llama3" : 
                        localConfig.provider === 'gemini' ? "gemini-1.5-flash" : "gpt-4o"
                      }
                      className="w-full bg-white/5 border border-white/10 rounded-xl py-3 px-4 text-white focus:outline-none focus:border-cyan-500/50 transition-colors"
                    />
                  </div>
                </motion.div>
              )}

              <div className="pt-4 flex gap-4">
                <button
                  onClick={onClose}
                  className="flex-1 py-4 bg-white/5 hover:bg-white/10 text-white font-bold rounded-2xl transition-colors"
                >
                  Cancel
                </button>
                <button
                  onClick={handleSave}
                  className="flex-1 py-4 bg-gradient-to-r from-cyan-500 to-blue-600 text-white font-bold rounded-2xl shadow-lg shadow-cyan-500/20 hover:opacity-90 transition-opacity"
                >
                  Save Settings
                </button>
              </div>
            </div>
          </div>
          
          <div className="bg-cyan-500/5 p-4 text-center">
            <p className="text-xs text-gray-500">
              <i className="fas fa-info-circle mr-2"></i>
              Local Ollama requires CORS configured on your server.
            </p>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
}
