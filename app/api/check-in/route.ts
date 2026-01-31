import { NextRequest, NextResponse } from "next/server";
import { processCheckIn } from "@/lib/agents/orchestrator";

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { userId, ...checkInData } = body;

    if (!userId) {
      return NextResponse.json(
        { error: "userId is required" },
        { status: 400 }
      );
    }

    const result = await processCheckIn(userId, checkInData);

    return NextResponse.json(result);
  } catch (error) {
    console.error("Check-in API error:", error);
    return NextResponse.json(
      { error: "Failed to process check-in", details: String(error) },
      { status: 500 }
    );
  }
}
