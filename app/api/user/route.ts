import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db";

// POST: Create or get user
export async function POST(request: NextRequest) {
  try {
    const { name, fitnessLevel, goals } = await request.json();

    if (!name) {
      return NextResponse.json({ error: "Name is required" }, { status: 400 });
    }

    const user = await prisma.user.create({
      data: {
        name,
        fitnessLevel: fitnessLevel || "intermediate",
        goals: (goals || ["strength", "cardio"]).join(","),
      },
    });

    return NextResponse.json(user);
  } catch (error) {
    console.error("User API error:", error);
    return NextResponse.json(
      { error: "Failed to create user" },
      { status: 500 }
    );
  }
}

// GET: Fetch user by id
export async function GET(request: NextRequest) {
  const userId = request.nextUrl.searchParams.get("id");

  if (!userId) {
    // Return first user as default (for demo)
    const user = await prisma.user.findFirst({
      orderBy: { createdAt: "desc" },
    });
    if (!user) {
      return NextResponse.json({ error: "No user found" }, { status: 404 });
    }
    return NextResponse.json(user);
  }

  const user = await prisma.user.findUnique({ where: { id: userId } });
  if (!user) {
    return NextResponse.json({ error: "User not found" }, { status: 404 });
  }

  return NextResponse.json(user);
}
