import { getAICompletion } from "@/lib/ai";
import { getDefaultPlanner, mergeWithDefaultPlanner } from "@/lib/defaultPlanner";
import { savePlanner } from "@/lib/storage";

// Create a prompt that asks for a compact, personalized JSON plan.
function createPlannerPrompt(form) {
  const focusArea = form.focusArea || "Skills";
  const skillLevel = form.currentSkill || "Beginner";
  const hoursPerWeek = form.timeAllocation || "10";
  const duration = form.duration || "2";
  const learningGoals = form.learningGoals || "Python and AI";
  const actionPlans = form.actionPlans || "";
  const buildingProjects = form.buildingProjects || "";
  const productivityGoals = form.productivityGoals || "";
  const strengths = form.strengths || "";
  const weaknesses = form.weaknesses || "";

  const primaryGoal = learningGoals.split(",")[0].trim() || learningGoals;
  const primaryProject = buildingProjects.split(",")[0].trim() || buildingProjects;

  return `Create a JSON personalized learning plan based on this user profile:

USER PROFILE:
- Learning Goal: ${learningGoals}
- Action Plans: ${actionPlans}
- Building Project: ${buildingProjects}
- Skill Level: ${skillLevel}
- Focus Area: ${focusArea}
- Hours per week: ${hoursPerWeek}
- Plan Duration: ${duration} years
- Strengths: ${strengths}
- Challenges: ${weaknesses}
- Productivity Goals: ${productivityGoals}

IMPORTANT INSTRUCTIONS:
1. Use EXACTLY these track names in weekRhythm and curriculum: "Review & Rest", "Python Foundations", "AI & Machine Learning", "Coding Practice", "AI Practice", "Project Build", "Weekly Review".
2. Curriculum topics must be SPECIFIC to "${learningGoals}" and "${buildingProjects}", adapted to ${skillLevel} level.
3. Every curriculum value MUST be a JSON array of 6 short strings (the app extends the roadmap after that).
4. Do not rename the tracks and do not add extra keys.

Return ONLY this JSON format, no text before or after:
{
  "weekRhythm": {
    "0": "Review & Rest",
    "1": "Python Foundations",
    "2": "AI & Machine Learning",
    "3": "Coding Practice",
    "4": "AI Practice",
    "5": "Project Build",
    "6": "Weekly Review"
  },
  "curriculum": {
    "Python Foundations": ["topic 1", "topic 2", "topic 3", "topic 4", "topic 5", "topic 6"],
    "AI & Machine Learning": ["topic 1", "topic 2", "topic 3", "topic 4", "topic 5", "topic 6"],
    "Coding Practice": ["topic 1", "topic 2", "topic 3", "topic 4", "topic 5", "topic 6"],
    "AI Practice": ["topic 1", "topic 2", "topic 3", "topic 4", "topic 5", "topic 6"],
    "Project Build": ["topic 1", "topic 2", "topic 3", "topic 4", "topic 5", "topic 6"],
    "Weekly Review": ["topic 1", "topic 2", "topic 3", "topic 4", "topic 5", "topic 6"],
    "Review & Rest": ["topic 1", "topic 2", "topic 3", "topic 4", "topic 5", "topic 6"]
  },
  "summary": "Your personalized ${duration}-year ${primaryGoal} plan focused on ${primaryProject}."
}`;
}

function extractJson(text) {
  if (!text) return null;
  const match = text.match(/\{[\s\S]*\}/);
  const candidate = match ? match[0] : text;
  try {
    return JSON.parse(candidate);
  } catch {
    const first = candidate.indexOf("{");
    const last = candidate.lastIndexOf("}");
    if (first >= 0 && last > first) {
      try {
        return JSON.parse(candidate.slice(first, last + 1));
      } catch {
        return null;
      }
    }
    return null;
  }
}

export async function POST(request) {
  try {
    const formData = await request.json();

    if (
      !formData.learningGoals ||
      !formData.actionPlans ||
      !formData.buildingProjects
    ) {
      return Response.json(
        { error: "Missing required fields" },
        { status: 400 }
      );
    }

    console.log(
      `[generate-planner] Generating plan (provider: ${formData.aiConfig?.provider || "default"})`
    );

    let generatedPlan = null;
    let usedFallback = true;
    try {
      const prompt = createPlannerPrompt(formData);
      const generatedText = await getAICompletion(prompt, formData.aiConfig);
      const parsed = extractJson(generatedText);
      if (parsed) {
        generatedPlan = mergeWithDefaultPlanner(parsed);
        usedFallback = false;
      }
    } catch (error) {
      console.error("[generate-planner] AI generation failed:", error.message);
    }

    // Always fall back to the full 2-year Python + AI roadmap.
    if (!generatedPlan) {
      const fallback = getDefaultPlanner();
      fallback.summary = `${fallback.summary} Tailored for: ${formData.learningGoals} (${formData.currentSkill || "Beginner"}, ${formData.timeAllocation || 15} h/week).`;
      generatedPlan = {
        weekRhythm: fallback.weekRhythm,
        curriculum: fallback.curriculum,
        summary: fallback.summary,
      };
      console.warn("[generate-planner] AI unavailable - returned the default roadmap");
    }

    const userId = request.headers.get("user-id") || null;
    let documentId = null;
    try {
      documentId = await savePlanner(userId, formData, generatedPlan);
    } catch (error) {
      console.error("[generate-planner] Could not persist planner:", error.message);
    }

    return Response.json(
      {
        success: true,
        usedFallback,
        documentId,
        weekRhythm: generatedPlan.weekRhythm,
        curriculum: generatedPlan.curriculum,
        summary: generatedPlan.summary,
        formData,
      },
      { status: 200 }
    );
  } catch (error) {
    console.error("[generate-planner] API error:", error);
    return Response.json(
      { error: error.message || "Failed to generate planner" },
      { status: 500 }
    );
  }
}
