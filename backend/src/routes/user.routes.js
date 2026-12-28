import { Router } from "express";
import {
    registerUser
    , loginUser
    , logoutUser
    , refreshAccessToken
    , changePassword
    , updateAccountDetails
    , getCurrentUser
    , updateProfilePic
    , deleteUser
    , getUserProfile
    , searchUsers
    , changeGmail
    , forgetPasswordGenerateOtp
    , verifyResetPasswordOtp
    , createAndSendEmailVerificationOtp
    , verifyEmailOtp
} from "../controllers/user.controller.js";
import { verifyJWT } from "../middlewares/auth.middleware.js";
import { validate } from "../middlewares/validate.middleware.js";
import { schemas } from "../validators/index.js";
import {
    loginLimiter,
    registerLimiter,
    otpLimiter,
    uploadLimiter
} from "../middlewares/rateLimit.middleware.js";
import { uploadImage } from "../middlewares/multer.middleware.js";


const router = Router();

router.route("/register").post(
    registerLimiter,
    uploadImage.fields([
        {
            name: "profilePic",
            maxCount: 1,
        },
    ]),
    validate(schemas.register),
    registerUser
);

router.route("/login").post(loginLimiter, validate(schemas.login), loginUser);
//secure  route
router.route("/logout").post(verifyJWT, logoutUser);//bug found;
router.route("/refresh-token").post(refreshAccessToken);
//patch
router.route("/change-password").patch(verifyJWT, validate(schemas.changePassword), changePassword);
router.route("/forgot-password-otp").post(otpLimiter, validate(schemas.forgotPassword), forgetPasswordGenerateOtp);
router.route("/verify-reset-password-otp").post(validate(schemas.resetPassword), verifyResetPasswordOtp);
router.route("/update-account-details").patch(verifyJWT, validate(schemas.updateAccount), updateAccountDetails);
router.route("/change-gmail").patch(verifyJWT, validate(schemas.changeEmail), changeGmail);
router.route("/update-profile-pic").patch(
    verifyJWT,
    uploadLimiter,
    uploadImage.single("profilePic"),
    updateProfilePic);
// to verify
router.route("/send-verification-otp").post(verifyJWT, otpLimiter, createAndSendEmailVerificationOtp);
router.route("/verify-email-otp").post(verifyJWT, validate(schemas.verifyEmail), verifyEmailOtp);
//get
router.route("/get-current-user").get(verifyJWT, getCurrentUser);
router.route("/profile/:userName").get(verifyJWT, getUserProfile);
router.route("/search").get(verifyJWT, searchUsers);

//delete
router.route("/delete-account").delete(verifyJWT, validate(schemas.deleteAccount), deleteUser);//same bug

//all bugs debuged..
//working good;





export default router;