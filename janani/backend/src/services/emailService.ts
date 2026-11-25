import nodemailer from 'nodemailer';

export interface ReminderEmail {
  kind: string;
  title: string;
  hospitalName: string;
  appointmentAt: Date;
  timeZone: string;
}

function reminderCopy(reminder: ReminderEmail) {
  const appointment = new Intl.DateTimeFormat('en-IN', {
    dateStyle: 'full', timeStyle: 'short', timeZone: reminder.timeZone,
  }).format(reminder.appointmentAt);
  const kind = reminder.kind === 'checkup' ? 'check-up' : 'vaccination';
  return {
    subject: `JANANI reminder: ${kind} tomorrow`,
    text: `Tomorrow you have ${reminder.title} (${kind}) at ${reminder.hospitalName}, ${appointment}.`,
  };
}

export async function sendReminderEmail(recipient: string, reminder: ReminderEmail): Promise<void> {
  const emailUser = process.env.EMAIL_USER;
  const emailPass = process.env.EMAIL_PASS;
  if (!emailUser || !emailPass) throw new Error('Email credentials are missing');
  const transporter = nodemailer.createTransport({ service: 'gmail', auth: { user: emailUser, pass: emailPass } });
  const copy = reminderCopy(reminder);
  await transporter.sendMail({
    from: `"JANANI" <${emailUser}>`, to: recipient, subject: copy.subject,
    text: copy.text,
    html: `<div style="font-family:Arial,sans-serif;line-height:1.6"><h2>Your JANANI reminder</h2><p>${escapeHtml(copy.text)}</p><p>Keep this reminder handy and contact your hospital if your appointment details change.</p></div>`,
  });
}

function escapeHtml(value: string): string {
  return value.replace(/[&<>"']/g, (character) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[character] as string);
}

export async function sendReminderSms(mobile: string, reminder: ReminderEmail): Promise<void> {
  const accountSid = process.env.TWILIO_ACCOUNT_SID;
  const authToken = process.env.TWILIO_AUTH_TOKEN;
  const from = process.env.TWILIO_FROM_NUMBER;
  if (!accountSid || !authToken || !from) throw new Error('SMS provider credentials are missing');
  const copy = reminderCopy(reminder);
  const body = new URLSearchParams({ To: mobile, From: from, Body: copy.text });
  const response = await fetch(`https://api.twilio.com/2010-04-01/Accounts/${accountSid}/Messages.json`, {
    method: 'POST',
    headers: { Authorization: `Basic ${Buffer.from(`${accountSid}:${authToken}`).toString('base64')}`, 'Content-Type': 'application/x-www-form-urlencoded' },
    body,
  });
  if (!response.ok) throw new Error(`SMS provider returned ${response.status}`);
}

export async function sendOTPEmail(
  recipient: string,
  otp: string
): Promise<void> {

  const emailUser = process.env.EMAIL_USER;
  const emailPass = process.env.EMAIL_PASS;

  if (!emailUser || !emailPass) {
    throw new Error('Email credentials are missing from .env');
  }

  const transporter = nodemailer.createTransport({
    service: 'gmail',
    auth: {
      user: emailUser,
      pass: emailPass,
    },
  });

  await transporter.sendMail({
    from: `"JANANI" <${emailUser}>`,
    to: recipient,
    subject: 'Your JANANI Verification Code',

    html: `
      <div style="font-family: Arial; padding: 20px;">
        <h2>Welcome to JANANI!</h2>

        <p>Your verification code is:</p>

        <h1 style="color: #e75480; letter-spacing: 5px;">
          ${otp}
        </h1>

        <p>This OTP is valid for 5 minutes.</p>

        <p>Please do not share this code with anyone.</p>

        <p>Thank you,<br>
        JANANI Team</p>
      </div>
    `,
  });
}
