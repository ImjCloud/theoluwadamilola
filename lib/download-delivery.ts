import { createHash } from "node:crypto";

function credentials() {
  const url = process.env.SUPABASE_URL?.trim();
  const key = (
    process.env.SUPABASE_SECRET_KEY ||
    process.env.SUPABASE_SERVICE_ROLE_KEY
  )?.trim();

  if (!url || !key || /YOUR_|REPLACE_|PLACEHOLDER|EXAMPLE/i.test(url + key)) {
    return null;
  }

  return { url: url.replace(/\/$/, ""), key };
}

export function hashDownloadToken(token: string) {
  return createHash("sha256").update(token).digest("hex");
}

export async function sendDownloadEmail(input: {
  email: string;
  title: string;
  url: string;
}) {
  const apiKey = process.env.RESEND_API_KEY?.trim();
  const from = process.env.DOWNLOAD_EMAIL_FROM?.trim();

  if (!apiKey || !from) {
    throw new Error(
      "Email delivery is not configured. Set RESEND_API_KEY and DOWNLOAD_EMAIL_FROM.",
    );
  }

  const title = escapeHtml(input.title);
  const downloadUrl = escapeHtml(input.url);
  const siteUrl = escapeHtml(new URL(input.url).origin);

  const subject = `Your requested document is ready | ${input.title}`;

  const html = `
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>${title} is ready</title>
</head>
<body style="margin:0;padding:0;background:#f4f6f8;font-family:Arial,Helvetica,sans-serif;color:#172033;">
  <div style="display:none;max-height:0;overflow:hidden;opacity:0;">
    Your requested portfolio document is ready for secure download.
  </div>

  <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0"
    style="background:#f4f6f8;padding:36px 12px;">
    <tr>
      <td align="center">
        <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0"
          style="max-width:600px;background:#ffffff;border:1px solid #e5e9ef;border-radius:14px;overflow:hidden;">

          <tr>
            <td style="background:#14243a;padding:28px 36px;">
              <p style="margin:0;color:#ffffff;font-size:19px;font-weight:700;letter-spacing:.2px;">
                Oluwadamilola John Joseph
              </p>
              <p style="margin:7px 0 0;color:#c7d2df;font-size:12px;letter-spacing:1.3px;text-transform:uppercase;">
                Digital Technology Business Analyst
              </p>
            </td>
          </tr>

          <tr>
            <td style="padding:38px 36px 24px;">
              <p style="margin:0 0 12px;color:#64748b;font-size:12px;font-weight:700;letter-spacing:1.2px;text-transform:uppercase;">
                Portfolio document delivery
              </p>

              <h1 style="margin:0 0 20px;color:#172033;font-size:26px;line-height:1.3;">
                Your document is ready.
              </h1>

              <p style="margin:0 0 16px;color:#475569;font-size:15px;line-height:1.8;">
                Hello,
              </p>

              <p style="margin:0 0 16px;color:#475569;font-size:15px;line-height:1.8;">
                Thank you for your interest in my professional portfolio.
                Your request has been processed successfully, and your
                requested document is now available.
              </p>

              <div style="margin:24px 0;padding:20px;background:#f7f9fc;border:1px solid #e5e9ef;border-radius:10px;">
                <p style="margin:0 0 7px;color:#64748b;font-size:11px;font-weight:700;letter-spacing:1px;text-transform:uppercase;">
                  Requested document
                </p>
                <p style="margin:0;color:#172033;font-size:17px;font-weight:700;line-height:1.5;">
                  ${title}
                </p>
              </div>

              <p style="margin:0 0 24px;color:#475569;font-size:15px;line-height:1.8;">
                Use the secure button below to access your document.
              </p>

              <table role="presentation" cellspacing="0" cellpadding="0" border="0">
                <tr>
                  <td align="center" style="border-radius:7px;background:#176b5b;">
                    <a href="${downloadUrl}"
                      style="display:inline-block;padding:15px 27px;color:#ffffff;text-decoration:none;font-size:14px;font-weight:700;">
                      Download ${title}
                    </a>
                  </td>
                </tr>
              </table>

              <p style="margin:25px 0 0;color:#64748b;font-size:13px;line-height:1.8;">
                For security, this private download link expires seven days
                after it was issued. Please keep it confidential.
              </p>

              <p style="margin:20px 0 0;color:#475569;font-size:14px;line-height:1.8;">
                I appreciate your time and consideration. If you need
                additional information about my professional experience,
                skills, or project work, please feel free to get in touch.
              </p>

              <p style="margin:24px 0 0;color:#475569;font-size:14px;line-height:1.8;">
                Kind regards,<br />
                <strong style="color:#172033;">Oluwadamilola John Joseph</strong><br />
                <span style="color:#64748b;">Digital Technology Business Analyst</span><br />
                <a href="${siteUrl}" style="color:#176b5b;text-decoration:none;">
                  View professional portfolio
                </a>
              </p>
            </td>
          </tr>

          <tr>
            <td style="padding:20px 36px;background:#f7f9fc;border-top:1px solid #e5e9ef;">
              <p style="margin:0;color:#94a3b8;font-size:11px;line-height:1.7;text-align:center;">
                This is an automated document-delivery email sent in response
                to your request. If you did not request this document, you
                can safely ignore this message.
              </p>
            </td>
          </tr>

        </table>
      </td>
    </tr>
  </table>
</body>
</html>`;

  const text = `
Hello,

Thank you for your interest in my professional portfolio.

Your request for ${input.title} has been processed successfully.

Download your document:
${input.url}

This private download link expires seven days after it was issued.

I appreciate your time and consideration. If you need additional information about my professional experience, skills, or project work, please feel free to get in touch.

Kind regards,
Oluwadamilola John Joseph
Digital Technology Business Analyst

Professional portfolio: ${new URL(input.url).origin}

If you did not request this document, you can ignore this email.
`.trim();

  const response = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${apiKey}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      from,
      to: [input.email],
      subject,
      html,
      text,
    }),
  });

  if (!response.ok) {
    const providerResponse = await response.text();

    let providerMessage = providerResponse;

    try {
      const parsed = JSON.parse(providerResponse);
      providerMessage =
        parsed.message ||
        parsed.error ||
        parsed.name ||
        providerResponse;
    } catch {
      // Keep the original response when it is not JSON.
    }

    console.error("Resend rejected local document email:", {
      status: response.status,
      message: providerMessage,
    });

    throw new Error(
      `Email provider rejected the message (${response.status}): ${String(providerMessage).slice(0, 300)}`
    );
  }
}

function escapeHtml(value: string) {
  return value.replace(
    /[&<>"']/g,
    (char) =>
      ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#39;",
      })[char] ?? char,
  );
}

export async function readPrivateDownload(objectName: string) {
  const creds = credentials();

  if (!creds) {
    throw new Error("Private Supabase storage is not configured.");
  }

  const response = await fetch(
    `${creds.url}/storage/v1/object/portfolio-downloads/${objectName
      .split("/")
      .map(encodeURIComponent)
      .join("/")}`,
    {
      headers: {
        apikey: creds.key,
        Authorization: `Bearer ${creds.key}`,
      },
      cache: "no-store",
    },
  );

  if (!response.ok) {
    throw new Error(`Private document retrieval failed (${response.status}).`);
  }

  return {
    bytes: await response.arrayBuffer(),
    contentType:
      response.headers.get("content-type") || "application/octet-stream",
  };
}
