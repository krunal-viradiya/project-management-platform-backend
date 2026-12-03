import { Router } from "express";
import {
	getCurrentUser,
	login,
	logoutUser,
	refreshAccessToken,
	registerUser,
	resendEmailVerification,
	forgotPasswordRequest,
	resetForgotPassword,
	changeCurrentPassword,
	verifyEmail,
} from "../controllers/auth.controllers.js";

import { validate } from "../middlewares/validator.middleware.js";
import {
	userLoginValidator,
	userRegisterValidator,
	userForgotPasswordValidator,
	userChangeCurrentPasswordValidator,
	userResetPasswordValidator,
} from "../validators/index.js";

import { verifyJWT } from "../middlewares/auth.middleware.js";

const router = Router();

// Register user route

router.route("/register").post(userRegisterValidator(), validate, registerUser);

// Login user route

router.route("/login").post(userLoginValidator(), validate, login);

// Logout user route ---------------------- Secure routes

router.route("/logout").post(verifyJWT, logoutUser);

// Verify email route

router.route("/verify-email/:verificationToken").get(verifyEmail);

// Current-user route  ---------------------- Secure routes

router.route("/current-user").get(verifyJWT, getCurrentUser);

// Refresh Acccess token route

router.route("/refresh-token").post(refreshAccessToken);

// Resend email verification route

router
	.route("/resend-email-verification")
	.post(verifyJWT, resendEmailVerification);

// Forgot password request

router
	.route("/forgot-password")
	.post(userForgotPasswordValidator(), validate, forgotPasswordRequest);

//  Reset password request

router
	.route("/reset-password/:resetToken")
	.post(userResetPasswordValidator(), validate, resetForgotPassword);

// Change current password ---------------------- Secure routes

router
	.route("/change-password")
	.post(
		verifyJWT,
		userChangeCurrentPasswordValidator(),
		validate,
		changeCurrentPassword,
	);

export default router;
