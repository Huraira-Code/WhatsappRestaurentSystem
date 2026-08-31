import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import User from "../models/usermodel.js";

// =======================
// SIGN UP
// =======================
export const signUp = async (req, res) => {
    try {
        const {
            name,
            email,
            password,
            number,
            logo
        } = req.body;

        // Validate required fields
        if (!name || !email || !password || !number) {
            return res.status(400).json({
                success: false,
                message: "Name, email, password and number are required"
            });
        }

        // Normalize email
        const normalizedEmail = email.toLowerCase().trim();

        // Check if user already exists
        const existingUser = await User.findOne({
            email: normalizedEmail
        });

        if (existingUser) {
            return res.status(409).json({
                success: false,
                message: "User with this email already exists"
            });
        }

        // Hash password
        const hashedPassword = await bcrypt.hash(password, 10);

        // Create user
        const user = await User.create({
            name: name.trim(),
            email: normalizedEmail,
            password: hashedPassword,
            number,
            logo: logo || null
        });

        // Remove password from response
        const userResponse = user.toObject();
        delete userResponse.password;

        return res.status(201).json({
            success: true,
            message: "User registered successfully",
            user: userResponse
        });

    } catch (error) {
        console.error("Signup error:", error);

        return res.status(500).json({
            success: false,
            message: "Internal server error"
        });
    }
};


// =======================
// SIGN IN
// =======================
export const signIn = async (req, res) => {
    try {
        const {
            email,
            password
        } = req.body;
        console.log(req.body)

        // Validate required fields
        if (!email || !password) {
            console.log("user not found")

            return res.status(400).json({
                success: false,
                message: "Email and password are required"
            });
        }

        // Find user
        const user = await User.findOne({
            email: email.toLowerCase().trim()
        });

        if (!user) {
            console.log("user not found")

            return res.status(401).json({
                success: false,
                message: "Invalid email or password"
            });
        }

        // Compare password
        const isMatch = await bcrypt.compare(
            password,
            user.password
        );

        if (!isMatch) {
                        console.log("user not found")

            return res.status(401).json({
                success: false,
                message: "Invalid email or password"
            });
        }

        // Generate JWT
        const token = jwt.sign(
            {
                userId: user._id,
                email: user.email
            },
            process.env.JWT_SECRET,
            {
                expiresIn: process.env.JWT_EXPIRES_IN || "7d"
            }
        );

        // Remove password
        const userData = user.toObject();
        delete userData.password;
        console.log(userData)
        return res.status(200).json({
            
            success: true,
            message: "Sign in successful",
            token,
            user: userData
        });

    } catch (error) {
        console.error("Sign in error:", error);

        return res.status(500).json({
            success: false,
            message: "Internal server error"
        });
    }
};

// =======================
// GET ACCOUNT DETAILS
// =======================
export const getAccountDetails = async (req, res) => {
    try {
        // User ID should come from the authentication middleware
        const userId = req.user?._id;

        if (!userId) {
            return res.status(401).json({
                success: false,
                message: "Unauthorized"
            });
        }

        // Find user
        const user = await User.findById(userId).select("-password");

        if (!user) {
            return res.status(404).json({
                success: false,
                message: "User not found"
            });
        }

        return res.status(200).json({
            success: true,
            message: "Account details fetched successfully",
            user
        });

    } catch (error) {
        console.error("Get account details error:", error);

        return res.status(500).json({
            success: false,
            message: "Internal server error"
        });
    }
};

// =======================
// UPDATE ACCOUNT DETAILS
// =======================
export const updateAccountDetails = async (req, res) => {
    try {
        const userId = req.user?._id;

        if (!userId) {
            return res.status(401).json({
                success: false,
                message: "Unauthorized"
            });
        }

        const {
            name,
            email,
            number,
            logo
        } = req.body;

        // Validate required fields
        if (!name || !email || !number) {
            return res.status(400).json({
                success: false,
                message: "Name, email and number are required"
            });
        }

        const normalizedEmail = email.toLowerCase().trim();

        // Check if email is already being used by another user
        const existingUser = await User.findOne({
            email: normalizedEmail,
            _id: { $ne: userId }
        });

        if (existingUser) {
            return res.status(409).json({
                success: false,
                message: "Email is already being used by another account"
            });
        }

        // Update account
        const user = await User.findByIdAndUpdate(
            userId,
            {
                name: name.trim(),
                email: normalizedEmail,
                number: number,
                logo: logo || null
            },
            {
                new: true,
                runValidators: true
            }
        ).select("-password");

        if (!user) {
            return res.status(404).json({
                success: false,
                message: "User not found"
            });
        }

        return res.status(200).json({
            success: true,
            message: "Account details updated successfully",
            user
        });

    } catch (error) {
        console.error("Update account details error:", error);

        return res.status(500).json({
            success: false,
            message: "Internal server error"
        });
    }
};