import { NextResponse } from "next/server";
import fs from "fs";
import path from "path";

const LEADS_FILE = path.join(process.cwd(), "leads.json");

export async function GET() {
  try {
    if (!fs.existsSync(LEADS_FILE)) {
      return NextResponse.json([]);
    }
    const leads = JSON.parse(fs.readFileSync(LEADS_FILE, "utf-8"));
    return NextResponse.json(leads);
  } catch (error) {
    return NextResponse.json([], { status: 500 });
  }
}
