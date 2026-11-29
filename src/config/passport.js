import passport from "passport";
import { Strategy as GoogleStrategy } from "passport-google-oauth20";
import { googleAuthService } from "../service/auth.service.js";
import env from "./env.js";
import logger from "../utils/logger.js";

passport.use(
  new GoogleStrategy(
    {
      clientID: env.googleServices.googleClientID,
      clientSecret: env.googleServices.googleClientSecret,
      callbackURL: env.googleServices.googleCallBackURL,
    },
    async (accessToken, refreshToken, profile, done) => {
      try {
        const email = profile.emails?.[0]?.value;
        const emailVerified =
          profile.emails?.[0]?.verified ?? profile._json?.email_verified;
        const isEmailVerified =
          emailVerified === true || emailVerified === "true";

        if (!email || !isEmailVerified) {
          logger.warn("Google sign-in rejected", {
            hasEmail: Boolean(email),
            emailVerified,
          });
          return done(null, false);
        }

        const user = await googleAuthService({
          email,
          name: profile.displayName,
          profileImage: profile.photos?.[0]?.value,
        });
        return done(null, user);
      } catch (error) {
        return done(error, null);
      }
    },
  ),
);

export default passport;