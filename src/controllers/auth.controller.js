import {
  getUserResponse,
  loginUser,
  registerUser,
  resetPassword,
  sendEmailVerificationService,
  sendResetCode,
  updatedUser,
  verifyEmailCode,
  verifyResetCode,
} from "../service/auth.service.js";
import { clearAuthCookie, generateTokenAndSetCookie } from "../utils/token.js";
import { successResponse } from "../utils/response.js";
import AppError from "../utils/AppError.js";
import env from "../config/env.js";


// google service
const googleAuth = (req, res) => {
  const user = req.user;
  generateTokenAndSetCookie(user, res);
  return res.redirect(`${env.frontendURL}/auth/success`);
};

// register email password
const register = async (req, res) => {
  const { name, email, password } = req.body;

  const user = await registerUser({
    name,
    email,
    password,
  });

  generateTokenAndSetCookie(user, res);
  return successResponse(res, {
    statusCode: 201,
    message: "User registered successfully",
    data: getUserResponse(user),
  });
};

// login
const login = async (req, res) => {
  const { email, password, rememberMe } = req.body;

  const user = await loginUser({
    email,
    password,
  });
  generateTokenAndSetCookie(user, res, rememberMe);
  return successResponse(res, {
    statusCode: 200,
    message: "User login successfully",
    data: getUserResponse(user),
  });
};



// logout
const logout = async (req, res) => {
  clearAuthCookie(res);
  return successResponse(res, {
    statusCode: 200,
    message: "User logout successfully",
  });
};

//profile
const profile = async (req, res) => {
  return successResponse(res, {
    statusCode: 200,
    message: "Profile fetched successfully",
    data: getUserResponse(req.user),
  });
};

// profile update
const updateProfile = async (req, res) => {
  const { id } = req.params;
  const authUser = req.user;

  if (authUser.id !== id && authUser.role !== "admin") {
    throw new AppError("You are not authorized to update this user", 403);
  }

  const user = await updatedUser(id, req.body);
  return successResponse(res, {
    statusCode: 200,
    message: "User profile updated successfully",
    data: getUserResponse(user),
  });
};

// password reset
const forgotPassword = async (req, res) => {
  await sendResetCode(req.body.email);
  return successResponse(res, {
    statusCode: 200,
    message: "If this email exists, a code has been sent",
  });
};

// otp verify
const verifyCode = async (req, res) => {
  const { email, code } = req.body;
  const resetToken = await verifyResetCode({ email, code });
  return successResponse(res, {
    statusCode: 200,
    message: "Code verified",
    data: { resetToken },
  });
};

// set new password
const resetPasswordController = async (req, res) => {
  const { email, resetToken, newPassword } = req.body;
  await resetPassword({ email, resetToken, newPassword });
  return successResponse(res, {
    statusCode: 200,
    message: "Password reset successfully",
  });
};


// verify email
const sendEmailVerification = async (req, res) => {
  const authUser = req.user;
  await sendEmailVerificationService(authUser);
  return successResponse(res, {
    statusCode: 200,
    message: "A code has been sent your email.",
  });
};

// verify email code 
const verifyEmail = async(req,res) => {
  const authUser = req.user;
  const {code} = req.body
 const user =  await verifyEmailCode({email:authUser.email,code})
  return successResponse(res ,{
    statusCode: 200,
    message: "Code verified",
    data:user
  })
}

export {
  verifyEmail,
  sendEmailVerification,
  googleAuth,
  register,
  login,
  logout,
  profile,
  forgotPassword,
  verifyCode,
  resetPasswordController,
  updateProfile,
};
