import { MongoClient } from "mongodb";
import axios from "axios";

export const dynamic = "force-dynamic";

const MONGODB_URI = process.env.MONGODB_URI || "mongodb://localhost:27017";
const DB_NAME = "planify";
const COLLECTION_NAME = "planners";
const OLLAMA_API = `${process.env.OLLAMA_API_URL || "http://localhost:11434"}/api/generate`;
const OLLAMA_MODEL = process.env.OLLAMA_MODEL || "granite4.1:3b";

export async function GET(request) {
  if (process.env.NODE_ENV === "production") {
    return new Response(null, { status: 404 });
  }

  const debug = {};

  try {
    // 1. Test Ollama
    console.log("🧪 Testing Ollama...");
    debug.ollama = { status: "testing" };
    
    try {
      const ollamaResponse = await axios.post(
        OLLAMA_API,
        {
          model: OLLAMA_MODEL,
          prompt: "Say 'working' in JSON: {status: value}",
          stream: false,
        },
        { timeout: 120000 }
      );
      
      debug.ollama = {
        status: "✅ Working",
        response: (ollamaResponse.data.response || "").substring(0, 100),
        modelUsed: OLLAMA_MODEL,
      };
      console.log("✅ Ollama is working!");
    } catch (error) {
      debug.ollama = {
        status: "❌ Error",
        error: error.message,
        code: error.code,
      };
      console.error("❌ Ollama Error:", error.message);
    }

    // 2. Check MongoDB
    console.log("🧪 Testing MongoDB...");
    debug.mongodb = { status: "testing" };
    
    const client = new MongoClient(MONGODB_URI);
    await client.connect();
    const db = client.db(DB_NAME);
    const collection = db.collection(COLLECTION_NAME);

    const count = await collection.countDocuments();
    const latest = await collection
      .find({})
      .sort({ createdAt: -1 })
      .limit(3)
      .toArray();

    debug.mongodb = {
      status: "✅ Connected",
      totalDocuments: count,
      latestRecords: latest.map((doc) => ({
        id: doc._id.toString(),
        createdAt: doc.createdAt,
        formData: {
          learningGoals: doc.formData?.learningGoals?.substring(0, 30),
          actionPlans: doc.formData?.actionPlans?.substring(0, 30),
          buildingProjects: doc.formData?.buildingProjects?.substring(0, 30),
        },
        hasGeneratedPlan: !!doc.generatedPlan,
        planSummary: doc.generatedPlan?.summary?.substring(0, 50),
      })),
    };
    console.log("✅ MongoDB is working!");

    await client.close();

    return Response.json(
      {
        success: true,
        timestamp: new Date().toISOString(),
        debug,
      },
      { status: 200 }
    );
  } catch (error) {
    console.error("Debug endpoint error:", error);
    debug.error = error.message;
    return Response.json(
      { success: false, error: error.message, debug },
      { status: 500 }
    );
  }
}
