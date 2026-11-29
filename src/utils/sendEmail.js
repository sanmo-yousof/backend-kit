
import nodemailer from "nodemailer";
import env from "../config/env.js";

const transporter = nodemailer.createTransport({
  host: env.smtp.smtpHost,
  port: env.smtp.smtpPort,
  secure: env.smtp.smtpPort === 465,
  auth: {
    user: env.smtp.smtpUser,
    pass: env.smtp.smtpPass,
  },
});

const sendEmail = async ({ to, subject, html }) => {
  return transporter.sendMail({
    from: env.smtp.mailFrom,
    to,
    subject,
    html,
  });
};

export default sendEmail;

