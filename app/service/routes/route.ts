import { NextRequest, NextResponse } from "next/server";
import dbConnect from "@/lib/mongodb";
import Dog from "@/models/Dog";

export async function POST(req: NextRequest) {
  try {
    await dbConnect();
    const body = await req.json();
    const { image, title, description, price } = body;
    const dog = new Dog({ image, title, description, price });
    await dog.save();
    return NextResponse.json({ success: true, data: dog }, { status: 201 });
  } catch (error) {
    return NextResponse.json(
      { success: false, error: (error as Error).message },
      { status: 500 }
    );
  }
}

export async function GET() {
  try {
    await dbConnect();
    const dogs = await Dog.find({});
    return NextResponse.json({ success: true, data: dogs }, { status: 200 });
  } catch (error) {
    return NextResponse.json(
      { success: false, error: (error as Error).message },
      { status: 500 }
    );
  }
}
