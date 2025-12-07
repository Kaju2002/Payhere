import { NextRequest, NextResponse } from "next/server";
import dbConnect from "@/lib/mongodb";
import Dog from "@/models/Dog";

export async function GET(
  req: NextRequest,
  context: { params: { id: string } } | { params: Promise<{ id: string }> }
) {
  try {
    await dbConnect();
    // Support both direct and Promise params (Next.js version differences)
    let params: { id: string };
    // Type guard to check if params is a Promise (no 'any')
    function isPromise<T>(value: T | Promise<T>): value is Promise<T> {
      return (
        typeof value === "object" &&
        value !== null &&
        "then" in value &&
        typeof (value as Promise<T>).then === "function"
      );
    }
    if (isPromise(context.params)) {
      params = (await context.params) as { id: string };
    } else {
      params = context.params as { id: string };
    }
    console.log("Requested dog id:", params.id);
    const dog = await Dog.findById(params.id);
    console.log("Dog found:", dog);
    if (!dog) {
      return NextResponse.json(
        { success: false, error: "Dog not found" },
        { status: 404 }
      );
    }
    return NextResponse.json({ success: true, data: dog }, { status: 200 });
  } catch (error) {
    return NextResponse.json(
      { success: false, error: (error as Error).message },
      { status: 500 }
    );
  }
}
