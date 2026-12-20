"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useAppStore } from "@/lib/store";

export default function StartRedirect() {
  const router = useRouter();
  const { plannerGenerated } = useAppStore();

  useEffect(() => {
    // We use a small timeout to ensure store is hydrated from localStorage
    const timer = setTimeout(() => {
      if (plannerGenerated) {
        router.push("/planner");
      } else {
        router.push("/question");
      }
    }, 500);

    return () => clearTimeout(timer);
  }, [plannerGenerated, router]);

  return (
    <div className="bg-[#060606] min-h-screen flex items-center justify-center">
      <div className="text-center">
        <div className="w-16 h-16 border-4 border-cyan-500/20 border-t-cyan-500 rounded-full animate-spin mx-auto mb-6"></div>
        <h2 className="text-2xl font-bold text-white mb-2">Preparing your workspace...</h2>
        <p className="text-gray-400">Setting up your personalized experience</p>
      </div>
    </div>
  );
}
