import { NextRequest, NextResponse } from "next/server";
import fs from "fs";
import path from "path";

const LEADS_FILE = path.join(process.cwd(), "leads.json");

interface Lead {
  url: string;
  email: string | null;
  timestamp: string;
}

export async function POST(req: NextRequest) {
  try {
    const { url, email } = await req.json();

    if (!url) {
      return NextResponse.json({ error: "URL required" }, { status: 400 });
    }

    const newLead: Lead = {
      url,
      email: email || null,
      timestamp: new Date().toISOString(),
    };

    let leads: Lead[] = [];
    if (fs.existsSync(LEADS_FILE)) {
      leads = JSON.parse(fs.readFileSync(LEADS_FILE, "utf-8"));
    }

    // Avoid duplicates
    const exists = leads.some((l) => l.url === url);
    if (!exists) {
      leads.push(newLead);
      fs.writeFileSync(LEADS_FILE, JSON.stringify(leads, null, 2));
    }

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Failed to save lead:", error);
    return NextResponse.json({ success: false }, { status: 500 });
  }
}
