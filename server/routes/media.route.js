import express from "express";
import { uploadLectureFile } from "../utils/multer.js";

const router = express.Router();

router.route("/upload-video").post((req, res, next) => {
    if (!process.env.AWS_REGION || !process.env.S3_BUCKET) {
        return res.status(500).json({
            success: false,
            message: "Missing AWS_REGION or S3_BUCKET configuration",
        });
    }
    uploadLectureFile.single("file")(req, res, (err) => {
        if (!err) return next();
        const statusCode = err.code === "LIMIT_FILE_SIZE" ? 413 : 400;
        return res.status(statusCode).json({
            success: false,
            message: err.message || "File upload failed",
        });
    });
}, async(req,res) => {
    try {
        if (!req.file) {
            return res.status(400).json({ success: false, message: "No file received" });
        }
        const key = req.file.key || "";
        const isPdf = req.file.mimetype === "application/pdf" || key.toLowerCase().includes("course-pdfs/");
        const fileType = isPdf ? "pdf" : "video";
        const url = req.file.location || `https://${process.env.S3_BUCKET}.s3.amazonaws.com/${req.file.key}`;
        res.status(200).json({
            success:true,
            message:"File uploaded successfully.",
            data:{
                url,
                secure_url: url,
                public_id: req.file.key,
                fileType,
            }
        });
    } catch (error) {
        console.log("Upload route error:", error);
        res.status(500).json({
            success: false,
            message: error?.message || "Error uploading file",
        });
    }
});
export default router;
