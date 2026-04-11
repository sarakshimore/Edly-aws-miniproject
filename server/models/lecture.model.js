import mongoose from "mongoose";

const lectureSchema = new mongoose.Schema({
  lectureTitle: {
    type: String,
    required: true,
  },
  url: { type: String },
  fileType: { type: String, enum: ["video", "pdf"], default: "video" },
  publicId: { type: String },
},{timestamps:true});

export const Lecture = mongoose.model("Lecture", lectureSchema);
