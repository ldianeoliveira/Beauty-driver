import nodemailer from "nodemailer";

interface AppointmentEmailInfo {
  salonName: string;
  serviceName: string;
  date: string;
  startTime: string;
  endTime: string;
  clientName: string;
}

function getTransport() {
  if (!process.env.SMTP_HOST) return null;
  return nodemailer.createTransport({
    host: process.env.SMTP_HOST,
    port: Number(process.env.SMTP_PORT ?? 587),
    secure: Number(process.env.SMTP_PORT) === 465,
    auth: process.env.SMTP_USER
      ? { user: process.env.SMTP_USER, pass: process.env.SMTP_PASSWORD }
      : undefined,
  });
}

async function send(subject: string, text: string) {
  const to = process.env.ADMIN_NOTIFICATION_EMAIL;
  const transport = getTransport();

  if (!transport || !to) {
    console.log(`[email] (não enviado, SMTP não configurado) ${subject}\n${text}`);
    return;
  }

  await transport.sendMail({
    from: process.env.SMTP_FROM || "Beauty Driver <no-reply@beautydriver.com>",
    to,
    subject,
    text,
  });
}

export async function sendAppointmentBookedEmail(info: AppointmentEmailInfo) {
  await send(
    `Novo agendamento — ${info.salonName}`,
    `O salão ${info.salonName} agendou "${info.serviceName}" para ${info.clientName} em ${info.date} das ${info.startTime} às ${info.endTime}.`
  );
}

export async function sendAppointmentCancelledEmail(info: AppointmentEmailInfo) {
  await send(
    `Agendamento cancelado — ${info.salonName}`,
    `O agendamento de "${info.serviceName}" para ${info.clientName} em ${info.date} das ${info.startTime} às ${info.endTime} (salão ${info.salonName}) foi cancelado.`
  );
}
