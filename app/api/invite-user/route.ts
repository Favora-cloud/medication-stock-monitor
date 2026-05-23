import { NextResponse } from "next/server";
import { Resend } from "resend";

const resend = new Resend(process.env.RESEND_API_KEY);

export async function POST(req: Request) {
  try {
    const { email, fullName, role } = await req.json();

    const joinUrl = `${process.env.NEXT_PUBLIC_APP_URL}/join`;

    const { error } = await resend.emails.send({
      from: "Medication Stock Monitor <onboarding@resend.dev>",
      to: email,
      subject: "You have been invited to join Medication Stock Monitor",
      html: `
        <h2>Hello ${fullName},</h2>
        <p>You have been invited to join your company account as <strong>${role}</strong>.</p>
        <p>Please click the link below to create your account:</p>
        <p><a href="${joinUrl}">Join Company Account</a></p>
        <p>Use this same email address: <strong>${email}</strong></p>
      `,
    });

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 400 });
    }

    return NextResponse.json({ success: true });
  } catch {
    return NextResponse.json(
      { error: "Failed to send invite email" },
      { status: 500 }
    );
  }
}


