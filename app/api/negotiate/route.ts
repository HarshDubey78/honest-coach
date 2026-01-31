import { NextRequest, NextResponse } from "next/server";
import { handleNegotiation } from "@/lib/agents/coachAgent";
import { prisma } from "@/lib/db";

export async function POST(request: NextRequest) {
  try {
    const { checkInId, userRequest } = await request.json();

    if (!checkInId || !userRequest) {
      return NextResponse.json(
        { error: "checkInId and userRequest are required" },
        { status: 400 }
      );
    }

    const checkIn = await prisma.checkIn.findUnique({
      where: { id: checkInId },
      include: { workout: true },
    });

    if (!checkIn) {
      return NextResponse.json(
        { error: "Check-in not found" },
        { status: 404 }
      );
    }

    // Get concerns from original decision
    const originalDecision = await prisma.decision.findFirst({
      where: {
        userId: checkIn.userId,
        decisionType: "READINESS_CALC",
      },
      orderBy: { timestamp: "desc" },
    });

    let concerns: string[] = [];
    if (originalDecision) {
      try {
        const reasoning = originalDecision.agentReasoning;
        // Extract concerns from reasoning text
        if (reasoning.toLowerCase().includes("concern")) {
          concerns.push(reasoning);
        }
      } catch {
        // ignore
      }
    }

    const negotiationResult = await handleNegotiation({
      recommendation: checkIn.recommendation,
      readinessScore: checkIn.readinessScore,
      concerns,
      userRequest,
    });

    // Log negotiation decision
    await prisma.decision.create({
      data: {
        userId: checkIn.userId,
        decisionType: "NEGOTIATION",
        inputData: JSON.stringify({ checkInId, userRequest }),
        agentReasoning: negotiationResult.coachResponse,
        confidenceScore: 0.8,
        decision: "COMPROMISE_OFFERED",
      },
    });

    return NextResponse.json({
      ...negotiationResult,
      originalWorkout: checkIn.workout,
    });
  } catch (error) {
    console.error("Negotiation API error:", error);
    return NextResponse.json(
      { error: "Failed to process negotiation" },
      { status: 500 }
    );
  }
}
