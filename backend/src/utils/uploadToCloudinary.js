const {
  cloudinary,
  configureCloudinary,
  isCloudinaryConfigured,
} = require("../config/cloudinary");

/**
 * Streams an in-memory Multer file buffer directly to Cloudinary so nothing
 * is ever written to the host's ephemeral filesystem.
 */
const uploadToCloudinary = (fileBuffer, folder = "social-post-app") => {
  if (!isCloudinaryConfigured()) {
    const err = new Error(
      "Image uploads are not configured on this server. Please set CLOUDINARY_CLOUD_NAME, CLOUDINARY_API_KEY, and CLOUDINARY_API_SECRET."
    );
    err.statusCode = 500;
    return Promise.reject(err);
  }

  // Ensure config reflects env vars even if dotenv loaded after initial import.
  configureCloudinary();

  return new Promise((resolve, reject) => {
    const stream = cloudinary.uploader.upload_stream(
      {
        folder,
        resource_type: "image",
      },
      (error, result) => {
        if (error) {
          const uploadErr = new Error(error.message || "Failed to upload image to Cloudinary");
          uploadErr.statusCode = 502;
          return reject(uploadErr);
        }
        return resolve(result);
      }
    );

    stream.end(fileBuffer);
  });
};

module.exports = uploadToCloudinary;
