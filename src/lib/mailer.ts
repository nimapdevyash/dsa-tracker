import nodemailer from 'nodemailer'

function createTransporter() {
  const user = process.env.EMAIL_USER
  const pass = process.env.EMAIL_APP_PASSWORD

  if (!user || !pass) {
    throw new Error('EMAIL_USER and EMAIL_APP_PASSWORD must be set')
  }

  return nodemailer.createTransport({
    service: 'gmail',
    auth: { user, pass },
  })
}

interface SendOTPOptions {
  to: string
  otp: string
  isNewUser: boolean
  appName?: string
}

export async function sendOTPEmail({ to, otp, isNewUser, appName = 'DSA Journey Tracker' }: SendOTPOptions) {
  const transporter = createTransporter()
  const from = process.env.EMAIL_USER!

  const otpDigits = otp.split('').join(' ')
  const action = isNewUser ? 'create your account' : 'sign in'

  const html = `
<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width,initial-scale=1">
  <title>Your sign-in code</title>
</head>
<body style="margin:0;padding:0;background:#09101c;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif;">
  <table width="100%" cellpadding="0" cellspacing="0" style="background:#09101c;padding:40px 16px;">
    <tr>
      <td align="center">
        <table width="480" cellpadding="0" cellspacing="0" style="background:#0f1929;border-radius:16px;border:1px solid rgba(80,120,180,0.15);overflow:hidden;max-width:100%;">
          <!-- Header -->
          <tr>
            <td style="padding:32px 32px 24px;border-bottom:1px solid rgba(80,120,180,0.12);">
              <table cellpadding="0" cellspacing="0">
                <tr>
                  <td style="background:linear-gradient(135deg,#e8984a,#58a8e0);border-radius:10px;width:40px;height:40px;text-align:center;vertical-align:middle;font-size:20px;">🧠</td>
                  <td style="padding-left:12px;">
                    <div style="color:#dce8f5;font-size:15px;font-weight:700;">${appName}</div>
                    <div style="color:#4c6580;font-size:11px;margin-top:2px;">progress tracker</div>
                  </td>
                </tr>
              </table>
            </td>
          </tr>
          <!-- Body -->
          <tr>
            <td style="padding:32px;">
              <p style="margin:0 0 8px;color:#7e9ab8;font-size:13px;text-transform:uppercase;letter-spacing:0.06em;font-weight:600;">Your sign-in code</p>
              <p style="margin:0 0 24px;color:#dce8f5;font-size:15px;line-height:1.6;">
                Use the code below to ${action}. It expires in <strong style="color:#e8984a;">10 minutes</strong>.
              </p>
              <!-- OTP Box -->
              <div style="background:#162133;border:1px solid rgba(80,120,180,0.22);border-radius:12px;padding:28px;text-align:center;margin-bottom:24px;">
                <div style="font-family:'Courier New',Courier,monospace;font-size:42px;font-weight:800;letter-spacing:12px;color:#dce8f5;line-height:1;">${otpDigits}</div>
                <div style="margin-top:12px;color:#4c6580;font-size:12px;">Enter this code in the app</div>
              </div>
              <p style="margin:0;color:#4c6580;font-size:12px;line-height:1.6;">
                If you didn't request this code, you can safely ignore this email.<br>
                This code is valid for one use only.
              </p>
            </td>
          </tr>
          <!-- Footer -->
          <tr>
            <td style="padding:20px 32px;border-top:1px solid rgba(80,120,180,0.12);">
              <p style="margin:0;color:#4c6580;font-size:11px;">Sent to ${to} · ${appName}</p>
            </td>
          </tr>
        </table>
      </td>
    </tr>
  </table>
</body>
</html>`

  await transporter.sendMail({
    from: `"${appName}" <${from}>`,
    to,
    subject: `${otp} — your ${appName} sign-in code`,
    text: `Your sign-in code is: ${otp}\n\nThis code expires in 10 minutes.\n\nIf you didn't request this, ignore this email.`,
    html,
  })
}
