import { NextResponse } from "next/server";

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const { email, timeframe, homeCity, targetCity, balancedBudget, weatherSummary } =
      body;

    if (!email || typeof email !== "string" || !email.includes("@")) {
      return NextResponse.json(
        { error: "Please enter a valid email address." },
        { status: 400 }
      );
    }

    const resendKey = process.env.RESEND_API_KEY;
    if (!resendKey) {
      // Clean fallback when RESEND_API_KEY is not configured yet
      return NextResponse.json({
        sent: false,
        previewMode: true,
        message: `Preview ready for ${email}. Add RESEND_API_KEY in .env.local to send live emails.`,
      });
    }

    const res = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${resendKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        from: "Odyssey <onboarding@resend.dev>",
        to: [email],
        subject: `Your Odyssey Trip Plan: ${targetCity} (${timeframe})`,
        text: [
          `Odyssey Trip Summary`,
          `--------------------`,
          `From: ${homeCity}`,
          `To: ${targetCity}`,
          `Timeframe: ${timeframe}`,
          `Estimated Balanced Budget: ${balancedBudget}`,
          `Arrival Weather: ${weatherSummary}`,
          ``,
          `Crafted with curiosity by Aditya Naagar (@eternal9294f).`,
        ].join("\n"),
      }),
    });

    if (!res.ok) {
      throw new Error("Resend API error");
    }

    return NextResponse.json({
      sent: true,
      previewMode: false,
      message: `Trip summary sent to ${email}.`,
    });
  } catch {
    return NextResponse.json(
      { error: "Could not send trip summary right now." },
      { status: 500 }
    );
  }
}
