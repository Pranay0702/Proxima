import mongoose from "mongoose";

const experienceSchema= new mongoose.Schema({
    id:{type:String, required:true},
    title:{type:String, required:true},
    company:{type:String, required:true},
    duration:{type:String, required:true},
    description:{type:String, required:false},
},{_id: false});

const educationSchema = new mongoose.Schema({
    id: {type: String, required: true},
    degree: {type: String, required: true},
    institution: {type: String, required: true},
    year: {type: String, required: true},
}, {_id: false});

const userSchema = new mongoose.Schema({
    username: {type: String, required: true, unique: true},
    email: {type: String, required: true, unique: true},
    location: {type: String, required: false},
    jobTitle: {type: String, required: false},
    company: {type: String, required: false},
    description: {type: String, required: false},
    phone: {type: String, required: false},
    profileImage:{type: String, required: false},
    coverImage:{type: String, required: false},
    skills:[{type:String}],
    experience:[experienceSchema],
    education:[educationSchema],
    password: {type: String, required: true},
    // Set only by scripts/seed.js, which replaces these accounts each time it runs.
    isDemo: {type: Boolean, default: false, index: true},
}, {timestamps: true});

export const DEMO_USERNAME = 'Demo User';

const User = mongoose.model('User', userSchema);
export default User;