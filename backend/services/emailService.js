import nodemailer from 'nodemailer';

// Create transporter - with fallback to console logging for development
let transporter = null;

const initTransporter = () => {
  if (transporter) return transporter;

  // Check if SMTP credentials are configured
  if (process.env.SMTP_HOST && process.env.SMTP_USER && process.env.SMTP_PASS) {
    transporter = nodemailer.createTransport({
      host: process.env.SMTP_HOST,
      port: parseInt(process.env.SMTP_PORT) || 587,
      secure: process.env.SMTP_SECURE === 'true',
      auth: {
        user: process.env.SMTP_USER,
        pass: process.env.SMTP_PASS
      }
    });
    console.log('📧 Email service configured with SMTP');
  } else {
    // Console mode for development
    console.log('📧 Email service in CONSOLE mode (no SMTP configured)');
    transporter = {
      sendMail: async (options) => {
        // Extract OTP from text content
        const otpMatch = options.text?.match(/OTP.*?(\d{6})/i) || options.text?.match(/is:\s*(\d{6})/);
        const otp = otpMatch ? otpMatch[1] : 'N/A';

        console.log('\n');
        console.log('╔══════════════════════════════════════════════════════════╗');
        console.log('║                    📧 OTP EMAIL                          ║');
        console.log('╠══════════════════════════════════════════════════════════╣');
        console.log(`║  To: ${options.to.padEnd(50)} ║`);
        console.log('╠══════════════════════════════════════════════════════════╣');
        console.log('║                                                          ║');
        console.log(`║              🔐 YOUR OTP CODE: ${otp}                   ║`);
        console.log('║                                                          ║');
        console.log('║           (Valid for 5 minutes)                          ║');
        console.log('╚══════════════════════════════════════════════════════════╝');
        console.log('\n');
        return { messageId: 'console-mode' };
      }
    };
  }

  return transporter;
};


export const sendOTPEmail = async (email, otp) => {
  const transport = initTransporter();

  const mailOptions = {
    from: process.env.SMTP_FROM || '"MediCheck" <noreply@medicheck.com>',
    to: email,
    subject: 'Your MediCheck Verification Code',
    text: `Hello,

Your OTP for MediCheck is: ${otp}

This code is valid for 5 minutes.
Do not share this code with anyone.

If you didn't request this code, please ignore this email.

- MediCheck Team`,
    html: `
<!DOCTYPE html>
<html>
<head>
  <style>
    body { font-family: Arial, sans-serif; background-color: #f5f5f5; padding: 20px; }
    .container { max-width: 500px; margin: 0 auto; background: white; border-radius: 12px; padding: 40px; box-shadow: 0 4px 6px rgba(0,0,0,0.1); }
    .logo { text-align: center; margin-bottom: 30px; }
    .logo h1 { color: #2563eb; margin: 0; }
    .otp-box { background: linear-gradient(135deg, #2563eb, #7c3aed); color: white; font-size: 32px; letter-spacing: 8px; text-align: center; padding: 20px; border-radius: 8px; margin: 30px 0; font-weight: bold; }
    .message { color: #4a5568; line-height: 1.6; }
    .warning { color: #e53e3e; font-size: 14px; margin-top: 20px; }
    .footer { text-align: center; color: #718096; font-size: 12px; margin-top: 30px; border-top: 1px solid #e2e8f0; padding-top: 20px; }
  </style>
</head>
<body>
  <div class="container">
    <div class="logo">
      <h1>🏥 MediCheck</h1>
    </div>
    <p class="message">Hello,</p>
    <p class="message">Your verification code is:</p>
    <div class="otp-box">${otp}</div>
    <p class="message">This code is valid for <strong>5 minutes</strong>.</p>
    <p class="warning">⚠️ Do not share this code with anyone.</p>
    <div class="footer">
      <p>If you didn't request this code, please ignore this email.</p>
      <p>© 2026 MediCheck. All rights reserved.</p>
    </div>
  </div>
</body>
</html>`
  };

  try {
    const result = await transport.sendMail(mailOptions);
    console.log(`📧 OTP sent to ${email}`);
    return { success: true, messageId: result.messageId };
  } catch (error) {
    console.error('Email send error:', error);
    return { success: false, error: error.message };
  }
};

export const sendWelcomeEmail = async (email, name) => {
  const transport = initTransporter();

  const mailOptions = {
    from: process.env.SMTP_FROM || '"MediCheck" <noreply@medicheck.com>',
    to: email,
    subject: 'Welcome to MediCheck!',
    text: `Hello ${name},

Welcome to MediCheck! Your account has been successfully created.

You can now access all our healthcare services.

- MediCheck Team`,
    html: `
<!DOCTYPE html>
<html>
<head>
  <style>
    body { font-family: Arial, sans-serif; background-color: #f5f5f5; padding: 20px; }
    .container { max-width: 500px; margin: 0 auto; background: white; border-radius: 12px; padding: 40px; box-shadow: 0 4px 6px rgba(0,0,0,0.1); }
    .logo { text-align: center; margin-bottom: 30px; }
    .logo h1 { color: #2563eb; margin: 0; }
    .welcome { background: linear-gradient(135deg, #10b981, #059669); color: white; text-align: center; padding: 30px; border-radius: 8px; margin: 20px 0; }
    .welcome h2 { margin: 0; font-size: 24px; }
    .message { color: #4a5568; line-height: 1.6; }
    .footer { text-align: center; color: #718096; font-size: 12px; margin-top: 30px; border-top: 1px solid #e2e8f0; padding-top: 20px; }
  </style>
</head>
<body>
  <div class="container">
    <div class="logo">
      <h1>🏥 MediCheck</h1>
    </div>
    <div class="welcome">
      <h2>Welcome, ${name}! 🎉</h2>
    </div>
    <p class="message">Your account has been successfully created.</p>
    <p class="message">You can now access all our healthcare services including:</p>
    <ul class="message">
      <li>Book appointments with doctors</li>
      <li>Manage your medical records</li>
      <li>Order prescriptions</li>
      <li>And much more!</li>
    </ul>
    <div class="footer">
      <p>© 2026 MediCheck. All rights reserved.</p>
    </div>
  </div>
</body>
</html>`
  };

  try {
    await transport.sendMail(mailOptions);
    return { success: true };
  } catch (error) {
    console.error('Welcome email error:', error);
    return { success: false, error: error.message };
  }
};
