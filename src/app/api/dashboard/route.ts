import { prisma } from "@/lib/prisma";
import { NextResponse } from "next/server";

export async function GET() {
  try {
    const now = new Date();
    const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);
    const startOfWeek = new Date(now);
    startOfWeek.setDate(now.getDate() - now.getDay());
    startOfWeek.setHours(0, 0, 0, 0);

    // Run all queries in parallel
    const [
      totalCustomers,
      monthlyInteractions,
      weeklyInteractions,
      recentInteractions,
      recentCustomers,
      customersWithoutInteractions,
    ] = await Promise.all([
      // Total customers
      prisma.customer.count(),

      // This month's interactions
      prisma.interaction.count({
        where: { date: { gte: startOfMonth } },
      }),

      // This week's interactions
      prisma.interaction.count({
        where: { date: { gte: startOfWeek } },
      }),

      // Recent 5 interactions with customer name
      prisma.interaction.findMany({
        orderBy: { date: "desc" },
        take: 5,
        include: {
          customer: { select: { id: true, name: true } },
        },
      }),

      // Recent 5 customers
      prisma.customer.findMany({
        orderBy: { createdAt: "desc" },
        take: 5,
        select: {
          id: true,
          name: true,
          phone: true,
          email: true,
          createdAt: true,
        },
      }),

      // Customers with no interactions
      prisma.customer.count({
        where: { interactions: { none: {} } },
      }),
    ]);

    return NextResponse.json({
      summary: {
        totalCustomers,
        monthlyInteractions,
        weeklyInteractions,
        customersWithoutInteractions,
      },
      recentInteractions,
      recentCustomers,
    });
  } catch (error) {
    console.error("GET /api/dashboard error:", error);
    return NextResponse.json(
      { error: "ダッシュボードデータの取得に失敗しました" },
      { status: 500 }
    );
  }
}
