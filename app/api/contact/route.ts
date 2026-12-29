import { NextRequest, NextResponse } from "next/server";
import { parseContactSubmission } from "@/lib/contact";
import { sendContactEmail } from "@/lib/send-email";

export async function POST(request: NextRequest) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid submission." }, { status: 400 });
  }

  const result = parseContactSubmission(body);
  if (!result.ok) {
    if (result.spam) console.warn("Contact form blocked:", result.spam);
    return NextResponse.json({ error: result.error }, { status: 400 });
  }

  try {
    await sendContactEmail(result.data);
    return NextResponse.json({ success: true });
  } catch (err) {
    console.error("Contact form error:", err);
    return NextResponse.json(
      { error: "Something went wrong. Please try emailing us directly." },
      { status: 500 }
    );
  }
}
