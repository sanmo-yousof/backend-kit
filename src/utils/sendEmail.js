
import nodemailer from "nodemailer";
import env from "../config/env.js";

const transporter = nodemailer.createTransport({
  host: env.smtpHost,
  port: env.smtpPort,
  secure: env.smtpPort === 465,
  auth: {
    user: env.smtpUser,
    pass: env.smtpPass,
  },
});

const sendEmail = async ({ to, subject, html }) => {
  return transporter.sendMail({
    from: env.mailFrom,
    to,
    subject,
    html,
  });
};

export default sendEmail;

