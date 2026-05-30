import { NextRequest, NextResponse } from "next/server";

export async function GET() {
  const apiKey = process.env.XAI_API_KEY;

  if (!apiKey) {
    return NextResponse.json({ error: "XAI_API_KEY not set" }, { status: 500 });
  }

  try {
    // List all models the key has access to
    const response = await fetch("https://api.x.ai/v1/models", {
      headers: {
        "Authorization": `Bearer ${apiKey}`,
      },
    });

    const data = await response.json();

    if (!response.ok) {
      return NextResponse.json(
        { error: "Failed to fetch models", details: data },
        { status: response.status }
      );
    }

    // Filter to show image-related models if any
    const imageModels = data.data?.filter((m: any) =>
      m.id.toLowerCase().includes("image") ||
      m.id.toLowerCase().includes("flux") ||
      m.id.toLowerCase().includes("grok")
    ) || [];

    return NextResponse.json({
      success: true,
      totalModels: data.data?.length || 0,
      allModels: data.data?.map((m: any) => m.id) || [],
      imageRelatedModels: imageModels.map((m: any) => m.id),
      raw: data,
    });
  } catch (error: any) {
    return NextResponse.json(
      { error: "Failed to connect to xAI", details: error.message },
      { status: 500 }
    );
  }
}
