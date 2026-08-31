import express from "express";
import {
    signUp,
    signIn,
    getAccountDetails,
    updateAccountDetails
} from "../controllers/userController.js";

import { isVerifiedUser } from "../middlewares/tokenVerification.js";

const router = express.Router();

router.post("/signup", signUp);
router.post("/signin", signIn);

router.get(
    "/account",isVerifiedUser(),
    getAccountDetails
);


router.put(
    "/account",
    isVerifiedUser(),
    updateAccountDetails
);

export default router;