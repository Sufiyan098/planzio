import { fetchLatestPlanner } from "@/lib/storage";
import { getDefaultPlanner, normalizePlanner } from "@/lib/defaultPlanner";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const planner = await fetchLatestPlanner();
    const saved = planner
      ? normalizePlanner(
          planner.generatedPlan?.weekRhythm,
          planner.generatedPlan?.curriculum
        )
      : null;

    if (planner && saved) {
      return Response.json(
        {
          success: true,
          weekRhythm: saved.weekRhythm,
          curriculum: saved.curriculum,
          summary: planner.generatedPlan?.summary || null,
          formData: planner.formData || null,
          createdAt: planner.createdAt || null,
        },
        { status: 200 }
      );
    }

    // No planner yet (or it is in an old format): show the default roadmap.
    const fallback = getDefaultPlanner();
    return Response.json(
      {
        success: true,
        isDefault: true,
        weekRhythm: fallback.weekRhythm,
        curriculum: fallback.curriculum,
        summary: fallback.summary,
        formData: fallback.formData,
        createdAt: null,
      },
      { status: 200 }
    );
  } catch (error) {
    console.error("[fetch-planner] API error:", error.message);
    const fallback = getDefaultPlanner();
    return Response.json(
      {
        success: true,
        isDefault: true,
        weekRhythm: fallback.weekRhythm,
        curriculum: fallback.curriculum,
        summary: fallback.summary,
        formData: fallback.formData,
        createdAt: null,
      },
      { status: 200 }
    );
  }
}
