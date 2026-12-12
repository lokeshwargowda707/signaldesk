
require("dotenv").config();

const { generateJson, isConfigured } =
 require("../src/services/llmClient.service");

async function testNvidia() {
  try {
    console.log("Checking NVIDIA configuration...");

    if (!isConfigured()) {
      throw new Error("NVIDIA API key is missing");
    }

    console.log("Configuration found!");
    console.log("Sending test request to NVIDIA NIM...");

    const result = await generateJson({
      systemPrompt:
        "Return a JSON object with a field named status.",
      userPrompt:
        "Set status to connected.",
      temperature: 0.2,
      maxTokens: 100,
    });

    console.log("\nNVIDIA RESPONSE:");
    console.log(JSON.stringify(result.data, null, 2));

    console.log("\nMODEL:", result.usage.model);
    console.log("\nNVIDIA CONNECTION SUCCESSFUL!");
  } catch (error) {
    console.error("\nNVIDIA TEST FAILED:");
    console.error(error.message);
    process.exitCode = 1;
  }
}

testNvidia();
