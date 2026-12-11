import { body } from "express-validator";
import { AvailableUserRole } from "../utils/constants.js";

const userRegisterValidator = () => {
	return [
		body("email")
			.trim()
			.notEmpty()
			.withMessage("Email is required!")
			.isEmail()
			.withMessage("Email is invalid!"),
		body("username")
			.trim()
			.notEmpty()
			.withMessage("Username is required!")
			.isLowercase()
			.withMessage("Username must be in lower case!"),
		body("password")
			.trim()
			.notEmpty()
			// .isStrongPassword()
			.withMessage("Password must be requried!"),
		body("fullName").optional().trim(),
	];
};

const userLoginValidator = () => {
	return [
		body("email").optional().isEmail().withMessage("Email is invalid!"),
		body("password").notEmpty().withMessage("Password is required"),
	];
};

const userChangeCurrentPasswordValidator = () => {
	return [
		body("oldPassword").notEmpty().withMessage("Old password required!"),
		body("newPassword").notEmpty().withMessage("New password required!"),
	];
};

const userForgotPasswordValidator = () => {
	return [
		body("email")
			.notEmpty()
			.withMessage("Email is required!")
			.isEmail()
			.withMessage("Email is invalid!"),
	];
};

const userResetPasswordValidator = () => {
	return [body("newPassword").notEmpty().withMessage("Password is required!")];
};

const createProjectValidator = () =>{
	return [
		body("name")
			.notEmpty()
			.withMessage("Name is required!"),
		body("description")
			.optional()
	]	
}

const addMembersToProjectValidator = () => {
	return [
		body("email")
			.trim()
			.notEmpty()
			.withMessage("Email is required")
			.isEmail()
			.withMessage("Email is invalid"),
		body("role")
			.notEmpty()
			.withMessage("Role be reqruired!")
			.isIn(AvailableUserRole)
			.withMessage("Role is invalid!")
	]
}

export {
	userRegisterValidator,
	userLoginValidator,
	userChangeCurrentPasswordValidator,
	userForgotPasswordValidator,
	userResetPasswordValidator,
	createProjectValidator,
	addMembersToProjectValidator

};
