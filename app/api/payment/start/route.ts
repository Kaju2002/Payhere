import { NextRequest, NextResponse } from "next/server";
import crypto from "crypto";

const merchant_id = process.env.NEXT_PUBLIC_PAYHERE_MERCHANT_ID || "";
const merchant_secret = process.env.PAYHERE_MERCHANT_SECRET || "";

interface PaymentRequest {
  order_id: string;
  amount: string;
  currency: string;
  items?: string;
}

export async function POST(request: NextRequest) {
  try {
    const body: PaymentRequest = await request.json();
    const { order_id, amount, currency } = body;

    if (!order_id || !amount || !currency) {
      return NextResponse.json(
        { error: "Missing required fields: order_id, amount, currency" },
        { status: 400 }
      );
    }

    const amountNum = parseFloat(amount);
    if (isNaN(amountNum) || amountNum <= 0) {
      return NextResponse.json(
        { error: "Invalid amount value" },
        { status: 400 }
      );
    }

    const hash = crypto
      .createHash("md5")
      .update(
        merchant_id +
          order_id +
          amount +
          currency +
          crypto
            .createHash("md5")
            .update(merchant_secret)
            .digest("hex")
            .toUpperCase()
      )
      .digest("hex")
      .toUpperCase();

    return NextResponse.json({
      hash,
      merchant_id,
      success: true,
    });
  } catch (error) {
    return NextResponse.json(
      { error: "Failed to generate hash" },
      { status: 500 }
    );
  }
}
