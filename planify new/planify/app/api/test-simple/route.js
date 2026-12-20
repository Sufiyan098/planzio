import axios from "axios";
import { MongoClient } from "mongodb";

const OLLAMA_API = `${process.env.OLLAMA_API_URL || "http://localhost:11434"}/api/generate`;
const OLLAMA_MODEL = process.env.OLLAMA_MODEL || "granite4.1:3b";
const MONGODB_URI = process.env.MONGODB_URI || "mongodb://localhost:27017";

export async function POST(request) {
  if (process.env.NODE_ENV === "production") {
    return new Response(null, { status: 404 });
  }

  try {
    console.log("ðŸ§ª SIMPLE TEST START");
    const results = {};

    // TEST 1: Ollama Simple Call
    console.log("1ï¸âƒ£ Testing Ollama...");
    try {
      const start = Date.now();
      const response = await axios.post(
        OLLAMA_API,
        {
          model: OLLAMA_MODEL,
          prompt: "Output: OK",
          stream: false,
        },
        { timeout: 30000 }
      );
      const duration = Date.now() - start;
      results.ollama = {
        success: true,
        duration: `${duration}ms`,
        responseLength: response.data.response.length,
        firstChars: response.data.response.substring(0, 50),
      };
      console.log("âœ… Ollama works! Response:", results.ollama);
    } catch (error) {
      results.ollama = {
        success: false,
        error: error.message,
        code: error.code,
        timeout: error.code === "ECONNABORTED",
      };
      console.error("âŒ Ollama failed:", results.ollama);
    }

    // TEST 2: MongoDB Connection
    console.log("2ï¸âƒ£ Testing MongoDB...");
    try {
      const client = new MongoClient(MONGODB_URI);
      await client.connect();

      const db = client.db("planify");
      const collection = db.collection("planners");

      // Try to insert test data
      const testDoc = {
        test: true,
        timestamp: new Date(),
        message: "Test from debug endpoint",
      };

      const insertResult = await collection.insertOne(testDoc);
      results.mongodb = {
        success: true,
        insertedId: insertResult.insertedId.toString(),
        message: "Test document inserted successfully",
      };
      console.log("âœ… MongoDB write works!");

      // List all databases
      const adminDb = client.db().admin();
      const databases = await adminDb.listDatabases();
      results.allDatabases = databases.databases.map((db) => db.name);

      await client.close();
    } catch (error) {
      results.mongodb = {
        success: false,
        error: error.message,
      };
      console.error("âŒ MongoDB failed:", results.mongodb);
    }

    // TEST 3: JSON Generation with the configured model
    if (results.ollama?.success) {
      console.log("3ï¸âƒ£ Testing JSON generation...");
      try {
        const jsonPrompt = `Generate this exact format, ONLY return JSON:
{
  "status": "working",
  "test": true
}`;

        const response = await axios.post(
          OLLAMA_API,
          {
            model: OLLAMA_MODEL,
            prompt: jsonPrompt,
            stream: false,
          },
          { timeout: 30000 }
        );

        const text = response.data.response;
        const jsonMatch = text.match(/\{[\s\S]*\}/);

        if (jsonMatch) {
          const parsed = JSON.parse(jsonMatch[0]);
          results.jsonTest = {
            success: true,
            parsed: parsed,
          };
          console.log("âœ… JSON generation works!");
        } else {
          results.jsonTest = {
            success: false,
            error: "No JSON found in response",
            response: text.substring(0, 100),
          };
          console.error("âŒ No JSON in response");
        }
      } catch (error) {
        results.jsonTest = {
          success: false,
          error: error.message,
        };
        console.error("âŒ JSON test failed:", error.message);
      }
    }

    console.log("ðŸ§ª TEST COMPLETE", results);

    return Response.json({
      success: true,
      results,
      summary: {
        ollamaWorking: results.ollama?.success,
        mongodbWorking: results.mongodb?.success,
        jsonGenerationWorking: results.jsonTest?.success,
      },
    });
  } catch (error) {
    console.error("âŒ Test failed:", error);
    return Response.json(
      { success: false, error: error.message },
      { status: 500 }
    );
  }
}
