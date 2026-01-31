import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db";

export async function GET(request: NextRequest) {
  try {
    const userId = request.nextUrl.searchParams.get("userId");
    if (!userId) {
      return NextResponse.json({ streak: 0 });
    }

    const checkIns = await prisma.checkIn.findMany({
      where: { userId },
      orderBy: { date: "desc" },
      take: 30,
      select: { date: true },
    });

    if (checkIns.length === 0) {
      return NextResponse.json({ streak: 0 });
    }

    // Count consecutive days with check-ins
    let streak = 0;
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    for (let i = 0; i < 30; i++) {
      const targetDate = new Date(today);
      targetDate.setDate(targetDate.getDate() - i);
      const targetStr = targetDate.toISOString().split("T")[0];

      const hasCheckIn = checkIns.some((c) => {
        const cDate = new Date(c.date);
        return cDate.toISOString().split("T")[0] === targetStr;
      });

      if (hasCheckIn) {
        streak++;
      } else if (i === 0) {
        // Today hasn't been checked in yet, that's okay — check from yesterday
        continue;
      } else {
        break;
      }
    }

    return NextResponse.json({ streak });
  } catch (error) {
    console.error("Streak API error:", error);
    return NextResponse.json({ streak: 0 });
  }
}
