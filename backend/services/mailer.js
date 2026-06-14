import nodemailer from "nodemailer";

// Drift-alert email. When SMTP_HOST is unset the message is recorded in the
// email_outbox table (status "queued") instead of silently pretending to send.

let transporter = null;
function getTransporter() {
  if (transporter) return transporter;
  if (!process.env.SMTP_HOST) return null;
  transporter = nodemailer.createTransport({
    host: process.env.SMTP_HOST,
    port: parseInt(process.env.SMTP_PORT, 10) || 587,
    secure: false,
    auth:
      process.env.SMTP_USER && process.env.SMTP_PASS
        ? { user: process.env.SMTP_USER, pass: process.env.SMTP_PASS }
        : undefined,
  });
  return transporter;
}

export async function queueDriftEmail(prisma, toAddress, criticalCount) {
  const subject = `TrueShelf — ${criticalCount} SKU${criticalCount === 1 ? "" : "s"} crossed the drift threshold`;
  const body =
    `${criticalCount} SKU${criticalCount === 1 ? " has" : "s have"} crossed the critical drift threshold this cycle. ` +
    `Open the accuracy dashboard to review the watchlist before your next buy.`;

  const tx = getTransporter();
  if (!tx) {
    // SMTP not configured — record in outbox, visible in-app, honest about not sending.
    await prisma.emailOutbox.create({
      data: { toAddress, subject, body, status: "queued" },
    });
    return { sent: false, queued: true };
  }

  try {
    await tx.sendMail({
      from: process.env.SMTP_FROM || "alerts@trueshelf.app",
      to: toAddress,
      subject,
      text: body,
    });
    await prisma.emailOutbox.create({
      data: { toAddress, subject, body, status: "sent" },
    });
    return { sent: true, queued: false };
  } catch (err) {
    await prisma.emailOutbox.create({
      data: { toAddress, subject, body, status: "failed" },
    });
    return { sent: false, queued: false, error: err.message };
  }
}