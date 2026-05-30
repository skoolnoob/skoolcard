import { NextResponse } from "next/server";

export async function POST() {
  const apiKey = process.env.XAI_API_KEY;

  if (!apiKey) {
    return NextResponse.json({ error: "XAI_API_KEY not set" }, { status: 500 });
  }

  const modelsToTest = [
    "grok-imagine-image-quality",
    "grok-2-image",
    "flux",
  ];

  const results: any[] = [];

  for (const model of modelsToTest) {
    try {
      const response = await fetch("https://api.x.ai/v1/images/generations", {
        method: "POST",
        headers: {
          "Authorization": `Bearer ${apiKey}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          model,
          prompt: "A simple test image of a red circle on white background, exactly 1084x576 pixels",
          n: 1,
          aspect_ratio: "16:9",
          resolution: "2k",
          response_format: "url",
        }),
      });

      if (response.ok) {
        const data = await response.json();
        results.push({
          model,
          status: "SUCCESS",
          imageUrl: data.data?.[0]?.url,
        });
        // If one works, we can stop or continue testing others
      } else {
        const errorText = await response.text();
        results.push({
          model,
          status: "FAILED",
          error: errorText,
        });
      }
    } catch (err: any) {
      results.push({
        model,
        status: "ERROR",
        error: err.message,
      });
    }
  }

  const successfulModels = results.filter(r => r.status === "SUCCESS");

  return NextResponse.json({
    testedModels: modelsToTest,
    results,
    hasWorkingImageModel: successfulModels.length > 0,
    workingModels: successfulModels.map(r => r.model),
    recommendation: successfulModels.length > 0 
      ? "Image generation is working on your key." 
      : "No image models are currently functional on this key, even though they may appear in the model list. You likely need to request Image Generation access from xAI support.",
  });
}
