import { User } from "../models/user.model.js";
import { ApiResponse } from "../utils/api-response.js";
import { asyncHandler } from "../utils/async-handler.js";
import { ApiError } from "../utils/api-error.js";
import { emailVerificationMailgenContent, forgotPasswordMailgenContent, sendEmail } from "../utils/mail.js"
import jwt from "jsonwebtoken";
import crypto from "crypto";

const generateAccessAndRefreshTokens = async (userId) => {
    try {
        const user = await User.findById(userId);
        const accessToken = user.generateAccessToken();
        const refreshToken = user.generateRefreshToken();

        user.refreshToken = refreshToken
        await user.save({validateBeforeSave: false})
        return {accessToken, refreshToken}
    } catch (error) {
        throw new ApiError(
            500,
            "Something went wrong while generating access token"
        );
    }
}



const registerUser = asyncHandler (async (req, res) => {
    const {email, username, password, role} = req.body;

    const existingUser = await User.findOne({
        $or: [{username}, {email}]
    })

    if(existingUser) {
        throw new ApiError(409, "User with email or username already exists", []);
    }

    const user = await User.create({
        email,
        password,
        username,
        isEmailVerified: false
    })

    const { unhashdToken, hashedToken, tokenExpiry } = user.generateTemporaryToken();

    user.emailVerificationToken = hashedToken
    user.emailVerificationExpiry = tokenExpiry

    await user.save({validateBeforeSave: false})

    await sendEmail({
        email: user?.email,
        subject: "Please verify your emial",
        mailgenContent: emailVerificationMailgenContent(
            user.username, 
            `${req.protocol}://${req.get("host")}/api/v1/users/verify-email/${unhashdToken}`
        )
    });

    const createdUser = await User.findById(user._id).select(
        "-password -refreshToken -emailVerificationToken -emailVerificationExpiry"
    );

    if(!createdUser) {
        throw new ApiError(500, "Something went wrong while registering a user");
    }

    return res
        .status(201)
        .json(new ApiResponse(
            200,
            {user: createdUser},
            "User registered successfully and verification email has been sent on your email"
            )
        )

});

const login = asyncHandler (async (req, res) => {
    const {email, password, username} = req.body

    if(!email) {
        throw new ApiError(400, "Username and email is required!" );
    }

    const user = await User.findOne({ email });

    if(!user) {
        throw new ApiError(400, "User does not exists!")
    }
    
    const isPasswordValid = await user.isPasswordCorrect(password);

    if(!isPasswordValid) {
        throw new ApiError(400, "Password was incorrect!");
    }

    const { accessToken, refreshToken } = await generateAccessAndRefreshTokens(user._id);

    const loggedInUser = await User.findById(user._id).select(
        "-password -refreshToken -emailVerificationToken -emailVerificationExpiry"
    );

    const options = {
        httpOnnly: true,
        secure: true
    }

    return res
        .status(200)
        .cookie("accessToken", accessToken, options)
        .cookie("refreshToken", refreshToken, options)
        .json(
            new ApiResponse(
                200,
                {
                    user: loggedInUser,
                    accessToken,
                    refreshToken
                },
                "User logged in successfully"
            )
        )

});

const logoutUser  = asyncHandler (async (req, res, next ) => {
    await User.findByIdAndUpdate(
        req.user._id,
        {
            $set: {
                refreshToken: "",
            }, 
        },
        {
            new: true
        }
    );
    const options = {
        httpOnnly: true,
        secure: true
    }

    return res  
        .status(200)
        .clearCookie("accessToken", options)
        .clearCookie("refreshToken", options)
        .json(
            new ApiResponse(200, {}, "User logedOut!")
        )
});

const getCurrentUser = asyncHandler (async (req, res, next) => {
    return res  
        .status(200)
        .json(
            new ApiResponse(
                200,
                req.user,
                "Current user fatch Successfully!"
            )
        )
});

const verifyEmail = asyncHandler (async (req, res, next) => {
    const {verificationToken} = req.params

    if(!verificationToken) {
        throw new ApiError (400, "Email verification token is missing!")
    }

    let hashedToken = crypto    
        .createHash('sha256')
        .update(verificationToken)
        .digest("hex")

        const user = await User.findOne({
            emailVerificationToken: hashedToken,
            emailVerificationExpiry: {$gt: Date.now()}
        })

        if(!user) {
            throw new ApiError(400, "Token is invalid or expired!")
        }

        user.emailVerificationToken = undefined;
        user.emailVerificationExpiry = undefined;

        user.isEmailVerified = true;

        await user.save({validateBeforeSave: false});

        return res 
            .status(200)
            .json(
                new ApiResponse(
                    200,
                    {
                        isEmailVerified: true
                    },
                    "Email is verified!"
                )
            )
})

const resendEmailVerification = asyncHandler(async (req, res, next) => {
    const user = await User.findById(req.user?._id);

    if(!user) {
        throw new ApiError(404, "User does not exists!")
    }

    if(user.isEmailVerified) {
        throw new ApiError(409, "Email is alredy verified!")
    }

    const { unhashdToken, hashedToken, tokenExpiry } = user.generateTemporaryToken();

    user.emailVerificationToken = hashedToken
    user.emailVerificationExpiry = tokenExpiry

    await user.save({validateBeforeSave: false})

    await sendEmail({
        email: user?.email,
        subject: "Please verify your emial",
        mailgenContent: emailVerificationMailgenContent(
            user.username, 
            `${req.protocol}://${req.get("host")}/api/v1/users/verify-email/${unhashdToken}`
        )
    });

    return res 
        .status(200)
        .json(
            new ApiResponse(
                200,
                {},
                "Mail has been sent to your email id!"
            )
        )


})


const refreshAccessToken = asyncHandler (async (req, res, next) => {
    const incomingRefreshToken = req.cookie.refreshToken || req.body.refreshToken;

    if(!incomingRefreshToken) {
        throw new ApiError(401, "Unauthorized access")
    }

    try {
        const decodedToken = jwt.verify(incomingRefreshToken, process.env.REFRESH_TOKEN_SECRET);

        const user = await User.findById(decodedToken?._id);

        if(!user) {
        throw new ApiError(404, "Invalid refresh token!");
        }

        if(incomingRefreshToken !== user?.refreshToken) {
            throw new ApiError(404, "Refresh token is expired!");
        }

        const option = {
            httpOnnly: true,
            secure: true
        }

        const {accessToken, refreshToken: newRefreshToken} = await generateAccessAndRefreshTokens(user._id);

        user.refreshToken = newRefreshToken;

        await user.save()

        return res
            .status(200)
            .cookie("accessToken", accessToken, option)
            .cookie("refreshToken", refreshToken, option)
            .json(
                new ApiResponse(
                    200,
                    {accessToken, refreshToken: newRefreshToken},
                    "Access token refreshed!"
                )

            )

    } catch (error) {
        throw new ApiError(404, "Invalid refresh token!");
    }
});

const forgotPasswordRequest = asyncHandler (async (req, res, next) => {
    const {email} = req.body;

    const user = await User.findOne({email})

    if(!user) {
        throw new ApiError(404, "User does not exists!", []);
    }

    const {unhashdToken, hashedToken, tokenExpiry } = user.generateTemporaryToken();

    user.forgotPasswordToken = hashedToken;
    user.forgotPassowordExpiry = tokenExpiry;

    await user.save({validateBeforeSave: false})

    await sendEmail({
        email: user?.email,
        subject: "Password reset request",
        mailgenContent: forgotPasswordMailgenContent(
            user.username, 
            `${process.env.FORGOT_PASSWORD-REDIRECT-URL}/${unhashdToken}`
        )
    })

    return res  
        .status(200)
        .json(
            new ApiResponse(
                200,
                {},
                "Password reset mail has been send to your email!"
            )
        )
})

const resetForgotPassword = asyncHandler(async (req, res, next) => {
    const {resetToken} = req.params;
    const {newPassword} = req.body;

    let hashedToken = crypto
        .createHash("sha256")
        .update(resetToken)
        .digest("hex")

        const user = await User.findOne({
            forgotPasswordToken: hashedToken,
            forgotPassowordExpiry: {$get: Date.now()}
        })

        if(!user) {
            throw new ApiError(489, "Token is invalid or expired!")
        }

        user.forgotPassowordExpiry = undefined
        user.forgotPasswordToken = undefined

        user.password = newPassword
        await user.save({ validateBeforeSave: false })

        return res 
            .status(200)
            .json(
                new ApiResponse(
                    200,
                    {},
                    "Password reset succesffuly!"
                )
            )

})

const changeCurrentPassword = asyncHandler (async (req, res, next) => {
    const {oldPassword, newPassword} = req.body;

    const user = await User.findById(req.user?._id);

    const isPasswordValid = await user.isPasswordCorrect(oldPassword)

    if(!isPasswordValid) {
        throw new ApiError(400, "Invalid old password!")
    }

    user.passwrod = newPassword;

    await user.save({validateBeforeSave: false})

    return res
        .status(200)
        .json(
            new ApiResponse(
                200,
                {},
                "Password changed successfully!"
            )
        )
})

export { 
    registerUser,
    login,
    logoutUser,
    verifyEmail,
    getCurrentUser,
    resendEmailVerification,
    refreshAccessToken,
    forgotPasswordRequest,
    resetForgotPassword,
    changeCurrentPassword
};