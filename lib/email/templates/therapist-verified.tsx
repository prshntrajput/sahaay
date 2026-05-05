interface TherapistVerifiedEmailProps {
  therapistName: string;
}

export function therapistVerifiedHtml({ therapistName }: TherapistVerifiedEmailProps): string {
  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>You're verified on Sahaay</title>
</head>
<body style="margin:0;padding:0;background:#f9fafb;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif;">
  <table width="100%" cellpadding="0" cellspacing="0" style="background:#f9fafb;padding:40px 20px;">
    <tr>
      <td align="center">
        <table width="100%" cellpadding="0" cellspacing="0" style="max-width:520px;background:#ffffff;border-radius:16px;border:1px solid #e5e7eb;overflow:hidden;">
          <!-- Header -->
          <tr>
            <td style="background:#6366f1;padding:32px 40px;text-align:center;">
              <p style="margin:0;font-size:28px;font-weight:700;color:#ffffff;letter-spacing:-0.5px;">Sahaay</p>
              <p style="margin:6px 0 0;font-size:13px;color:#c7d2fe;">सहाय — Support for every step</p>
            </td>
          </tr>
          <!-- Body -->
          <tr>
            <td style="padding:40px;">
              <p style="margin:0 0 16px;font-size:22px;font-weight:700;color:#111827;">
                You're verified! 🎉
              </p>
              <p style="margin:0 0 16px;font-size:15px;color:#374151;line-height:1.6;">
                Hi ${therapistName},
              </p>
              <p style="margin:0 0 16px;font-size:15px;color:#374151;line-height:1.6;">
                Your credentials have been reviewed and approved by our team. Your profile is now
                <strong>live on Sahaay</strong> — families searching for therapists in your
                specialisation can now discover and book sessions with you.
              </p>
              <table width="100%" cellpadding="0" cellspacing="0" style="margin:24px 0;">
                <tr>
                  <td style="background:#f0fdf4;border:1px solid #bbf7d0;border-radius:12px;padding:16px;">
                    <p style="margin:0;font-size:14px;color:#15803d;font-weight:600;">✓ Verified badge added to your profile</p>
                    <p style="margin:6px 0 0;font-size:14px;color:#15803d;">✓ Bookings are now enabled</p>
                    <p style="margin:6px 0 0;font-size:14px;color:#15803d;">✓ You'll receive email notifications for new bookings</p>
                  </td>
                </tr>
              </table>
              <p style="margin:0 0 24px;font-size:15px;color:#374151;line-height:1.6;">
                To get the most out of Sahaay, complete your availability calendar so families
                can book sessions that work for everyone.
              </p>
              <table cellpadding="0" cellspacing="0">
                <tr>
                  <td style="background:#6366f1;border-radius:9999px;padding:14px 32px;">
                    <a href="https://app.sahaay.in/therapist/schedule" style="color:#ffffff;font-size:15px;font-weight:600;text-decoration:none;">
                      Set your availability →
                    </a>
                  </td>
                </tr>
              </table>
            </td>
          </tr>
          <!-- Footer -->
          <tr>
            <td style="padding:24px 40px;border-top:1px solid #f3f4f6;text-align:center;">
              <p style="margin:0;font-size:12px;color:#9ca3af;">
                Questions? Reply to this email or write to <a href="mailto:support@sahaay.in" style="color:#6366f1;">support@sahaay.in</a>
              </p>
              <p style="margin:6px 0 0;font-size:12px;color:#d1d5db;">© 2026 Sahaay Technologies Pvt Ltd</p>
            </td>
          </tr>
        </table>
      </td>
    </tr>
  </table>
</body>
</html>`;
}
