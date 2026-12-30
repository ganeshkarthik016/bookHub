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
import { getAiTokenStatus, generateAiToken, revokeAiToken } from "../controllers/aiToken.controller.js";
import { verifyJWT } from "../middlewares/auth.middleware.js";
import { validate } from "../middlewares/validate.middleware.js";
import {
    registerSchema,
    loginSchema,
    changePasswordSchema,
    forgotPasswordSchema,
    resetPasswordSchema,
    updateAccountSchema,
    changeEmailSchema,
    verifyEmailSchema,
    deleteAccountSchema,
} from "../validators/index.js";
import {
    loginLimiter,
    registerLimiter,
    otpLimiter,
    uploadLimiter,
    interactionLimiter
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
    validate(registerSchema),
    registerUser
);

router.route("/login").post(loginLimiter, validate(loginSchema), loginUser);
//secure  route
router.route("/logout").post(verifyJWT, logoutUser);//bug found;
router.route("/refresh-token").post(refreshAccessToken);
//patch
router.route("/change-password").patch(verifyJWT, validate(changePasswordSchema), changePassword);
router.route("/forgot-password-otp").post(otpLimiter, validate(forgotPasswordSchema), forgetPasswordGenerateOtp);
router.route("/verify-reset-password-otp").post(validate(resetPasswordSchema), verifyResetPasswordOtp);
router.route("/update-account-details").patch(verifyJWT, validate(updateAccountSchema), updateAccountDetails);
router.route("/change-gmail").patch(verifyJWT, validate(changeEmailSchema), changeGmail);
router.route("/update-profile-pic").patch(
    verifyJWT,
    uploadLimiter,
    uploadImage.single("profilePic"),
    updateProfilePic);
// to verify
router.route("/send-verification-otp").post(verifyJWT, otpLimiter, createAndSendEmailVerificationOtp);
router.route("/verify-email-otp").post(verifyJWT, validate(verifyEmailSchema), verifyEmailOtp);
//get
router.route("/get-current-user").get(verifyJWT, getCurrentUser);
router.route("/profile/:userName").get(verifyJWT, getUserProfile);
router.route("/search").get(verifyJWT, searchUsers);

router.route("/ai-token")
    .get(verifyJWT, getAiTokenStatus)
    .post(verifyJWT, interactionLimiter, generateAiToken)
    .delete(verifyJWT, interactionLimiter, revokeAiToken);

//delete
router.route("/delete-account").delete(verifyJWT, validate(deleteAccountSchema), deleteUser);//same bug

//all bugs debuged..
//working good;





export default router;