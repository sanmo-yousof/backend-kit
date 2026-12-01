import dotenv from "dotenv";
dotenv.config();

const env = {
  nodeEnv: process.env.NODE_ENV || "development",
  port: Number(process.env.PORT) || 5000,

  mongoUri: process.env.MONGODB_URI,

  jwtSecret: process.env.JWT_SECRET,

  adminEmail:process.env.ADMIN_EMAIL || "admin@gmail.com",
  adminPassword:process.env.ADMIN_PASSWORD || "123456",

  frontendURL: process.env.FRONTEND_URL || "http://localhost:3000",

  smtp: {
    smtpHost: process.env.SMTP_HOST,
    smtpPort: Number(process.env.SMTP_PORT) || 2525,
    smtpUser: process.env.SMTP_USER,
    smtpPass: process.env.SMTP_PASS,
    mailFrom: process.env.MAIL_FROM,
    codeExpiredIn:Number(process.env.CODE_EXPIRED_IN) || 10,
  },

  googleServices:{
    googleClientID:process.env.GOOGLE_CLIENT_ID,
    googleClientSecret:process.env.GOOGLE_CLIENT_SECRET,
    googleCallBackURL:process.env.GOOGLE_CALLBACK_URL,
  }
};

export default env;
