import { Resend } from "resend";

export const resend = new Resend(process.env.RESEND_API_KEY!);

export async function sendEmail({
  to,
  subject,
  html,
}: {
  to: string;
  subject: string;
  html: string;
}) {
  const { error } = await resend.emails.send({
    from: "Sahaay <no-reply@sahaay.in>",
    to,
    subject,
    html,
  });

  if (error) throw new Error(`Email send failed: ${error.message}`);
}
