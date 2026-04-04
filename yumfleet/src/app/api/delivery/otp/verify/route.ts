import connectDb from "@/lib/db";
import emitEventHandler from "@/lib/emitEventHandler";
import DeliveryAssignment from "@/models/deliveryAssignment.model";
import Order from "@/models/order.model";
import { NextRequest, NextResponse } from "next/server";

export async function POST(req: NextRequest) {
  try {
    await connectDb();

    const body = await req.json();
    const orderId = body?.orderId;
    const otp = body?.otp;

    // Validate request
    if (!orderId || otp === undefined || otp === null) {
      return NextResponse.json(
        { message: "orderId or OTP not found" },
        { status: 400 }
      );
    }

    // Find order
    const order = await Order.findById(orderId);

    if (!order) {
      return NextResponse.json(
        { message: "order not found" },
        { status: 400 }
      );
    }

    // Debug logs (helps identify issue)
    console.log("OTP FROM USER:", otp);
    console.log("OTP IN DATABASE:", order.deliveryOtp);

    // Normalize values
    const dbOtp = String(order.deliveryOtp || "").trim();
    const userOtp = String(otp || "").trim();

    // Compare OTP
    if (dbOtp !== userOtp) {
      console.log("OTP MISMATCH:", dbOtp, userOtp);

      return NextResponse.json(
        { message: "Incorrect or expired Otp" },
        { status: 400 }
      );
    }

    // Update order
    order.status = "delivered";
    order.deliveryOtpVerification = true;
    order.deliveredAt = new Date();

    await order.save();

    // Emit socket event
    await emitEventHandler("order-status-update", {
      orderId: order._id,
      status: order.status,
    });

    // Update delivery assignment
    await DeliveryAssignment.updateOne(
      { order: orderId },
      { $set: { assignedTo: null, status: "completed" } }
    );

    return NextResponse.json(
      { message: "Delivery successfully completed" },
      { status: 200 }
    );

  } catch (error) {
    console.error("VERIFY OTP ERROR:", error);

    return NextResponse.json(
      { message: `verify otp error ${error}` },
      { status: 500 }
    );
  }
}
