import { NextRequest, NextResponse } from "next/server";
import crypto from "crypto";

const merchant_id = process.env.NEXT_PUBLIC_PAYHERE_MERCHANT_ID || "";
const merchant_secret = process.env.PAYHERE_MERCHANT_SECRET || "";

export async function POST(request: NextRequest) {
  try {
    const formData = await request.formData();

    const order_id = formData.get("order_id") as string;
    const payhere_amount = formData.get("payhere_amount") as string;
    const payhere_currency = formData.get("payhere_currency") as string;
    const status_code = formData.get("status_code") as string;
    const md5sig = formData.get("md5sig") as string;
    const payment_id = formData.get("payment_id") as string;

    // Verify payment signature
    const local_md5sig = crypto
      .createHash("md5")
      .update(
        merchant_id +
          order_id +
          payhere_amount +
          payhere_currency +
          status_code +
          crypto
            .createHash("md5")
            .update(merchant_secret)
            .digest("hex")
            .toUpperCase()
      )
      .digest("hex")
      .toUpperCase();

    if (local_md5sig !== md5sig) {
      return NextResponse.json(
        { status: "failed", error: "Invalid signature" },
        { status: 400 }
      );
    }

    // Check if payment was successful (status_code 2 = success)
    if (status_code === "2") {
      // TODO: Update your database here
      // Example: await updateOrderStatus(order_id, 'paid');
      return NextResponse.json(
        {
          status: "success",
          message: "Payment processed successfully",
        },
        { status: 200 }
      );
    } else {
      return NextResponse.json({ status: "failed" }, { status: 400 });
    }
  } catch (error) {
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}
