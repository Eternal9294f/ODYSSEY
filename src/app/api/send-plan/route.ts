import { NextResponse } from "next/server";

const WARM_SIGN_OFFS = [
  "Today you are just planning it. One day soon, you will be living it. Keep going.",
  "Every trip that changed someone's life started as a simple note like this. This is your beginning.",
  "What feels like a distant plan today will be your morning coffee view sooner than you think.",
  "You do not need everything figured out today. Just keep the dream on your calendar and take the next small step.",
  "One day you will look back at this exact plan and smile at how it all came together. Safe travels ahead.",
];

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const {
      name,
      email,
      timeframe,
      homeCity,
      targetCity,
      balancedBudget,
      weatherSummary,
    } = body;

    if (!email || typeof email !== "string" || !email.includes("@")) {
      return NextResponse.json(
        { error: "Please enter a valid email address." },
        { status: 400 }
      );
    }

    // Save lead to Supabase if configured (non-blocking)
    const supabaseUrl = process.env.SUPABASE_URL;
    const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
    if (supabaseUrl && supabaseKey) {
      await fetch(`${supabaseUrl}/rest/v1/trip_plans`, {
        method: "POST",
        headers: {
          apikey: supabaseKey,
          Authorization: `Bearer ${supabaseKey}`,
          "Content-Type": "application/json",
          Prefer: "return=minimal",
        },
        body: JSON.stringify({
          name: name || null,
          email,
          timeframe,
          home_city: homeCity,
          target_city: targetCity,
          balanced_budget: balancedBudget,
          weather_summary: weatherSummary,
        }),
      }).catch(() => {});
    }

    const resendKey = process.env.RESEND_API_KEY;
    if (!resendKey) {
      return NextResponse.json({
        sent: false,
        previewMode: true,
        message: `Preview ready for ${email}. Add RESEND_API_KEY in .env.local to send live emails.`,
      });
    }

    const greeting = name ? `Hey ${name},` : "Hey there,";
    const signOff =
      WARM_SIGN_OFFS[Math.floor(Math.random() * WARM_SIGN_OFFS.length)];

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
          greeting,
          ``,
          `Here is your Odyssey Trip Summary:`,
          `--------------------------------`,
          `From: ${homeCity}`,
          `To: ${targetCity}`,
          `Timeframe: ${timeframe}`,
          `Estimated Balanced Budget: ${balancedBudget}`,
          `Arrival Weather: ${weatherSummary}`,
          ``,
          `(${signOff})`,
          ``,
          `Bye,`,
          `eternal9294f`,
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
