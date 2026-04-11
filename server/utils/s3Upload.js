import {
  S3Client,
  PutObjectCommand,
  DeleteObjectCommand,
} from "@aws-sdk/client-s3";

const s3 = new S3Client({
  region: process.env.AWS_REGION,
});

export async function uploadToS3(file) {
  const key = `uploads/${Date.now()}-${file.originalname}`;
  const params = {
    Bucket: process.env.S3_BUCKET,
    Key: key,
    Body: file.buffer,
    ContentType: file.mimetype,
  };

  await s3.send(new PutObjectCommand(params));

  return {
    url: `https://${process.env.S3_BUCKET}.s3.amazonaws.com/${key}`,
    key,
  };
}

export async function uploadToS3WithFolder(file, folder) {
  const safeFolder = folder || "uploads";
  const key = `${safeFolder}/${Date.now()}-${file.originalname}`;
  const params = {
    Bucket: process.env.S3_BUCKET,
    Key: key,
    Body: file.buffer,
    ContentType: file.mimetype,
  };

  await s3.send(new PutObjectCommand(params));

  return {
    url: `https://${process.env.S3_BUCKET}.s3.amazonaws.com/${key}`,
    key,
  };
}

export async function deleteFromS3(key) {
  if (!key) return;

  await s3.send(
    new DeleteObjectCommand({
      Bucket: process.env.S3_BUCKET,
      Key: key,
    })
  );
}
