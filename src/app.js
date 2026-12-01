import express from "express";
import cors from "cors";
import cookieParser from "cookie-parser";

import  healthCheck  from "./routes/health.routes.js";
import  indexCheck  from "./routes/index.routes.js";
import authRoutes from "./routes/auth.routes.js";
import notificationRoutes from "./routes/notification.routes.js";
import errorMiddleware from "./middlewares/error.middleware.js";
import env from "./config/env.js";
import "./config/passport.js";
import passport from "./config/passport.js";


const app = express();


app.use(
  cors({
    origin: env.frontendURL,
    credentials: true,
  }),
);

app.use(passport.initialize())

app.use(express.json());
app.use(cookieParser());
app.use(express.urlencoded({extended:true}));


app.use("/api/health",healthCheck);
app.use("/",indexCheck);

app.use("/api",authRoutes);
app.use("/api",notificationRoutes);



app.use(errorMiddleware);

export default app ;