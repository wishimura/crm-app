import { prisma } from "@/lib/prisma";
import { NextRequest, NextResponse } from "next/server";

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const customerId = searchParams.get("customer_id");

    if (!customerId) {
      return NextResponse.json(
        { error: "customer_id is required" },
        { status: 400 }
      );
    }

    const interactions = await prisma.interaction.findMany({
      where: { customerId },
      orderBy: { date: "desc" },
    });

    return NextResponse.json(interactions);
  } catch (error) {
    console.error("GET /api/interactions error:", error);
    return NextResponse.json(
      { error: "対応履歴の取得に失敗しました" },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();

    if (!body.customerId) {
      return NextResponse.json(
        { error: "顧客IDは必須です" },
        { status: 400 }
      );
    }
    if (!body.content || body.content.trim() === "") {
      return NextResponse.json(
        { error: "対応内容は必須です" },
        { status: 400 }
      );
    }
    if (!body.staffName || body.staffName.trim() === "") {
      return NextResponse.json(
        { error: "担当者名は必須です" },
        { status: 400 }
      );
    }

    const interaction = await prisma.interaction.create({
      data: {
        customerId: body.customerId,
        date: new Date(body.date || new Date()),
        content: body.content.trim(),
        staffName: body.staffName.trim(),
      },
    });

    return NextResponse.json(interaction, { status: 201 });
  } catch (error) {
    console.error("POST /api/interactions error:", error);
    return NextResponse.json(
      { error: "対応履歴の登録に失敗しました" },
      { status: 500 }
    );
  }
}
