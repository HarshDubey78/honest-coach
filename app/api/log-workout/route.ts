import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db";

export async function POST(request: NextRequest) {
  try {
    const { workoutId, completed, actualDuration, userFeedback, difficultyRating } =
      await request.json();

    if (!workoutId) {
      return NextResponse.json(
        { error: "workoutId is required" },
        { status: 400 }
      );
    }

    const workout = await prisma.workout.update({
      where: { id: workoutId },
      data: {
        completed: completed ?? true,
        completedAt: completed ? new Date() : null,
        actualDuration: actualDuration || null,
        userFeedback: userFeedback || null,
        difficultyRating: difficultyRating || null,
      },
    });

    // Log the completion decision for observability
    await prisma.decision.create({
      data: {
        userId: workout.userId,
        decisionType: "WORKOUT_COMPLETE",
        inputData: JSON.stringify({
          workoutId,
          completed,
          difficultyRating,
        }),
        agentReasoning: userFeedback
          ? `User feedback: "${userFeedback}". Difficulty: ${difficultyRating}/10.`
          : `Workout ${completed ? "completed" : "skipped"}.`,
        confidenceScore: 1.0,
        decision: completed ? "COMPLETED" : "SKIPPED",
      },
    });

    return NextResponse.json({ success: true, workout });
  } catch (error) {
    console.error("Log workout API error:", error);
    return NextResponse.json(
      { error: "Failed to log workout" },
      { status: 500 }
    );
  }
}
