import nodemailer from 'nodemailer';

const sendEmail = async (options) => {
  // Create a transporter
  // For dev, we can use Ethereal or just rely on env vars.
  // If no env vars, we might log it.
  
  if (!process.env.SMTP_HOST) {
    console.log('No SMTP config found. Email content:', options.message);
    return;
  }

  const transporter = nodemailer.createTransport({
    host: process.env.SMTP_HOST,
    port: process.env.SMTP_PORT,
    auth: {
      user: process.env.SMTP_EMAIL,
      pass: process.env.SMTP_PASSWORD,
    },
  });

  const message = {
    from: `${process.env.FROM_NAME} <${process.env.FROM_EMAIL}>`,
    to: options.email,
    subject: options.subject,
    text: options.message,
  };

  const info = await transporter.sendMail(message);

  console.log('Message sent: %s', info.messageId);
};

export default sendEmail;
