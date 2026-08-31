import mongoose from "mongoose";



const userSchema = new mongoose.Schema({
    name: {
        type: String,
        required: true
    },
    email: {
        type: String,
        required: true
    },

    password: {
        type: String,
        required: true
    },

    number: {
        type: Number,
        require : true
    },
    logo : {
        type : String,
    }


}, { timestamps: true });

export default mongoose.model("User", userSchema);
