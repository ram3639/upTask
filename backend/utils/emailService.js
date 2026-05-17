const nodemailer = require('nodemailer');

let transporter;

async function initTransporter() {
  if (transporter) return transporter;

  // We recommend providing real SMTP details in production.
  // For local development, this creates a temporary Ethereal account automatically.
  if (process.env.SMTP_USER && process.env.SMTP_PASS) {
    transporter = nodemailer.createTransport({
      host: process.env.SMTP_HOST || 'smtp.gmail.com',
      port: process.env.SMTP_PORT || 587,
      secure: process.env.SMTP_SECURE === 'true',
      auth: {
        user: process.env.SMTP_USER,
        pass: process.env.SMTP_PASS,
      },
    });
  } else {
    // Generate test Ethereal account
    console.log('[INFO] No SMTP details found, creating temporary Ethereal account for testing...');
    const testAccount = await nodemailer.createTestAccount();
    transporter = nodemailer.createTransport({
      host: 'smtp.ethereal.email',
      port: 587,
      secure: false,
      auth: {
        user: testAccount.user,
        pass: testAccount.pass,
      },
    });
    console.log(`[INFO] Ethereal account created: ${testAccount.user}`);
  }
  return transporter;
}

const sendVerificationEmail = async (toEmail, otpCode) => {
  try {
    const t = await initTransporter();

    const info = await t.sendMail({
      from: '"upTask Support" <noreply@uptask.app>',
      to: toEmail,
      subject: 'Verify your upTask Account',
      html: `
        <div style="font-family: sans-serif; max-width: 600px; margin: 0 auto; color: #333;">
          <h2>Welcome to upTask!</h2>
          <p>Please use the following 6-digit code to verify your email address and activate your account:</p>
          <div style="margin: 24px 0; padding: 16px; background-color: #f4f4f4; border-radius: 8px; text-align: center;">
            <span style="font-size: 32px; font-weight: bold; letter-spacing: 4px; color: #2563EB;">${otpCode}</span>
          </div>
          <p>This code will expire in 10 minutes.</p>
          <p>Securely yours,<br>The upTask Team</p>
        </div>
      `,
    });

    // If using ethereal, we log the preview URL specifically to the terminal!
    if (info.messageId && nodemailer.getTestMessageUrl(info)) {
      console.log(`\n===========================================`);
      console.log(`[EMAIL SENT] OTP is: ${otpCode}`);
      console.log(`[PREVIEW URL]: ${nodemailer.getTestMessageUrl(info)}`);
      console.log(`===========================================\n`);
    } else {
      console.log(`[EMAIL SENT] to ${toEmail}`);
    }

    return true;
  } catch (err) {
    console.error('Failed to send email:', err);
    return false;
  }
};

module.exports = { sendVerificationEmail };
