interface CredentialRejectedEmailProps {
  therapistName: string;
  reason?: string;
}

export function credentialRejectedHtml({
  therapistName,
  reason,
}: CredentialRejectedEmailProps): string {
  const reasonBlock = reason
    ? `<table width="100%" cellpadding="0" cellspacing="0" style="margin:20px 0;">
        <tr>
          <td style="background:#fef2f2;border:1px solid #fecaca;border-radius:12px;padding:16px;">
            <p style="margin:0;font-size:13px;font-weight:600;color:#991b1b;text-transform:uppercase;letter-spacing:0.05em;">Reason provided</p>
            <p style="margin:8px 0 0;font-size:14px;color:#7f1d1d;line-height:1.6;">${reason}</p>
          </td>
        </tr>
      </table>`
    : "";

  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>Update on your Sahaay verification</title>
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
                Update on your verification
              </p>
              <p style="margin:0 0 16px;font-size:15px;color:#374151;line-height:1.6;">
                Hi ${therapistName},
              </p>
              <p style="margin:0 0 16px;font-size:15px;color:#374151;line-height:1.6;">
                Thank you for applying to join Sahaay as a verified professional. After reviewing
                your submitted credentials, our team was <strong>unable to approve your profile</strong>
                at this time.
              </p>
              ${reasonBlock}
              <p style="margin:0 0 16px;font-size:15px;color:#374151;line-height:1.6;">
                This doesn't mean your application is permanently rejected. You can re-submit
                updated or additional documents from your therapist profile at any time.
              </p>
              <p style="margin:0 0 24px;font-size:15px;color:#374151;line-height:1.6;">
                Common reasons for rejection include unclear document scans, expired certificates,
                or missing registration numbers. Please ensure your documents are legible and valid.
              </p>
              <table cellpadding="0" cellspacing="0">
                <tr>
                  <td style="background:#6366f1;border-radius:9999px;padding:14px 32px;">
                    <a href="https://app.sahaay.in/therapist/profile" style="color:#ffffff;font-size:15px;font-weight:600;text-decoration:none;">
                      Update your profile →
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
