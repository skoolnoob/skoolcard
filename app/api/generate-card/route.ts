import { NextRequest, NextResponse } from "next/server";

interface GenerateRequest {
  group: {
    name: string;
    description: string;
    memberCount: string;
  };
  url: string;
  email?: string | null;
  style?: string;
}

// Epic Skool.com style prompt templates for group cards (1084x576)
function createPrompts(group: GenerateRequest["group"]) {
  const name = group.name;
  const members = group.memberCount;
  const shortDesc = group.description
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, 135);

  const size = "exactly 1084×576 resolution, wide landscape format 1084 width by 576 height";

  return [
    // Style 1: Skool Dark Premium (closest to Skool's dark community visuals)
    `Clean modern Skool-style community card, solid deep charcoal background, bold contemporary sans-serif typography in white, large prominent headline "${name}", crisp supporting line "${shortDesc}", small refined member count "${members}" in bottom right, ${size}, generous negative space, professional creator community aesthetic, high quality, trustworthy and premium feel, no illustrations, no photos, no icons, no gradients, pure typography driven design like official Skool community assets`,

    // Style 2: Skool Signature Green Accent
    `Premium Skool-inspired card design, rich dark background with Skool green accent (#00ff85), strong bold modern typography, large headline "${name}", clean description "${shortDesc}", "${members}" in elegant small text, ${size}, excellent hierarchy, sophisticated yet approachable community branding, minimal and confident, no decorative graphics, high-end creator platform visual style`,

    // Style 3: Skool Clean Light
    `Skool.com style light community card, warm off-white background (#f8f7f4), large bold dark typography, prominent headline "${name}", refined smaller text "${shortDesc}", muted gray member count "${members}", ${size}, very clean Swiss-style layout, exceptional typography, lots of breathing room, professional and modern creator community aesthetic, no illustrations or icons, pure elegant type treatment`,

    // Style 4: Skool Bold & Confident
    `Bold high-impact Skool-style card, deep dark background with vibrant Skool green accents, powerful large typography "${name}", sharp supporting description "${shortDesc}", clean small "${members}", ${size}, strong visual presence, premium community branding, confident and modern, minimal elements, high production value, no photos or illustrations, focused on strong typography like official Skool marketing materials`
  ];
}

export async function POST(req: NextRequest) {
  const { group, url, style = "luxury" }: GenerateRequest & { style?: string } = await req.json();

  const allPrompts = createPrompts(group);
  
  // Map style selection to prompt index
  const styleMap: Record<string, number> = {
    luxury: 0,
    emerald: 1,
    light: 2,
    dramatic: 3,
  };
  
  const selectedIndex = styleMap[style] ?? 0;
  const prompts = [allPrompts[selectedIndex]];
  const apiKey = process.env.XAI_API_KEY;

  if (!apiKey) {
    return NextResponse.json(
      { error: "XAI_API_KEY is not configured" },
      { status: 500 }
    );
  }

  // Correct model name provided by user (as of latest info)
  const imageModelsToTry = [
    "grok-imagine-image-quality",
    "grok-2-image", // fallback attempts
    "flux",
  ];

  try {
    const cards = await Promise.all(
      prompts.map(async (prompt, index) => {
        let lastError = "";

        for (const model of imageModelsToTry) {
          try {
            const response = await fetch("https://api.x.ai/v1/images/generations", {
              method: "POST",
              headers: {
                "Authorization": `Bearer ${apiKey}`,
                "Content-Type": "application/json",
              },
              body: JSON.stringify({
                model,
                prompt,
                n: 1,
                aspect_ratio: "16:9",     // Good match for 1084x576 (≈1.88:1)
                resolution: "2k",         // Higher than "1k" for better quality
                response_format: "url",
              }),
            });

            if (response.ok) {
              const data = await response.json();
              const imageUrl = data.data?.[0]?.url;

              if (imageUrl) {
                console.log(`✅ Successfully generated with model: ${model}`);
                return {
                  id: `card-${Date.now()}-${index}`,
                  url: imageUrl,
                  prompt: `${prompt} (model: ${model})`,
                };
              }
            } else {
              const errorText = await response.text();
              lastError = errorText;
              console.log(`Model ${model} failed:`, errorText);

              // If it's clearly a "no access" error, don't waste time trying more models
              if (errorText.includes("does not exist") || errorText.includes("does not have access")) {
                break;
              }
            }
          } catch (err) {
            console.error(`Error trying model ${model}:`, err);
          }
        }

        // If we get here, none of the models worked
        console.error("All image models failed. Last error:", lastError);
        throw new Error("NO_IMAGE_ACCESS");
      })
    );

    return NextResponse.json({ cards });
  } catch (error: any) {
    console.error("Image generation error:", error);
    const message = error?.message || "Unknown error";

    if (message === "NO_IMAGE_ACCESS") {
      return NextResponse.json(
        {
          error: "NO_IMAGE_ACCESS",
          teamId: "50349167-61b7-4f22-8e10-d6b483e12349",
          message: "Your xAI API key does not have access to any image generation models.",
        },
        { status: 403 }
      );
    }

    return NextResponse.json(
      { error: `Failed to generate images: ${message}` },
      { status: 500 }
    );
  }
}
