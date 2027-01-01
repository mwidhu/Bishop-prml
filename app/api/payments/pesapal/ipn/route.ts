import { connection, NextResponse } from "next/server";
import { verifyDonationPayment } from "@/lib/donation-service";

function acknowledgement(
  notificationType: string,
  orderTrackingId: string,
  merchantReference: string,
  status: 200 | 500,
) {
  return NextResponse.json(
    {
      orderNotificationType: notificationType,
      orderTrackingId,
      orderMerchantReference: merchantReference,
      status,
    },
    { status: 200, headers: { "Cache-Control": "no-store" } },
  );
}

export async function GET(request: Request) {
  await connection();
  const url = new URL(request.url);
  const notificationType = url.searchParams.get("OrderNotificationType") ?? "";
  const orderTrackingId = url.searchParams.get("OrderTrackingId") ?? "";
  const merchantReference = url.searchParams.get("OrderMerchantReference") ?? "";

  if (
    notificationType !== "IPNCHANGE" ||
    !/^[a-f\d-]{36}$/i.test(orderTrackingId) ||
    !/^DON-[a-f\d-]{36}$/i.test(merchantReference)
  ) {
    return acknowledgement(notificationType, orderTrackingId, merchantReference, 500);
  }

  try {
    await verifyDonationPayment({ orderTrackingId, merchantReference });
    return acknowledgement(notificationType, orderTrackingId, merchantReference, 200);
  } catch (error) {
    console.error(
      "Pesapal IPN processing failed",
      error instanceof Error ? error.name : "UnknownError",
    );
    return acknowledgement(notificationType, orderTrackingId, merchantReference, 500);
  }
}
