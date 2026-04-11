import multer from "multer";
import multerS3 from "multer-s3";
import { S3Client } from "@aws-sdk/client-s3";

const upload = multer({ storage: multer.memoryStorage() });

const s3 = new S3Client({
  region: process.env.AWS_REGION,
});

const lectureFileFilter = (req, file, cb) => {
  const lowerName = (file.originalname || "").toLowerCase();
  const isPdf =
    file.mimetype === "application/pdf" || lowerName.endsWith(".pdf");
  const isVideo =
    ["video/mp4", "video/webm"].includes(file.mimetype) ||
    lowerName.endsWith(".mp4") ||
    lowerName.endsWith(".webm");

  if (isPdf || isVideo) {
    cb(null, true);
    return;
  }
  cb(new Error("Invalid file type. Only MP4, WEBM, and PDF are allowed."));
};

export const uploadLectureFile = multer({
  storage: multerS3({
    s3,
    bucket: process.env.S3_BUCKET,
    contentType: multerS3.AUTO_CONTENT_TYPE,
    key: (req, file, cb) => {
      const lowerName = (file.originalname || "").toLowerCase();
      const folder =
        file.mimetype === "application/pdf" || lowerName.endsWith(".pdf")
          ? "course-pdfs"
          : "course-videos";
      cb(null, `${folder}/${Date.now()}-${file.originalname}`);
    },
  }),
  fileFilter: lectureFileFilter,
  limits: {
    fileSize: Number(process.env.LECTURE_UPLOAD_MAX_BYTES || 500 * 1024 * 1024),
  },
});

export default upload
