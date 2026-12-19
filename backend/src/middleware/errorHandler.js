const multer = require("multer");

const notFound = (req, res, _next) => {
  res.status(404).json({
    message: `Route not found: ${req.method} ${req.originalUrl}`,
  });
};

// Centralized error handler returning a uniform { message, errors? } shape.
const errorHandler = (err, _req, res, _next) => {
  let statusCode = err.statusCode || err.status || 500;
  let message = err.message || "Internal server error";
  let errors;

  // Mongoose schema validation error
  if (err.name === "ValidationError" && err.errors) {
    statusCode = 400;
    message = "Validation failed";
    errors = Object.values(err.errors).map((fieldErr) => ({
      field: fieldErr.path,
      message: fieldErr.message,
    }));
  }

  // MongoDB duplicate key error (unique index violation)
  else if (err.code === 11000) {
    statusCode = 409;
    const duplicateField = Object.keys(err.keyPattern || err.keyValue || {})[0];
    if (duplicateField === "email") {
      message = "An account with this email already exists";
    } else if (duplicateField === "username") {
      message = "This username is already taken";
    } else if (duplicateField) {
      message = `Duplicate value for field: ${duplicateField}`;
    } else {
      message = "A record with that unique value already exists";
    }
  }

  // Mongoose CastError / malformed ObjectId
  else if (err.name === "CastError") {
    statusCode = 400;
    message = `Invalid ${err.path || "identifier"} format`;
  }

  // JWT verification errors
  else if (err.name === "JsonWebTokenError") {
    statusCode = 401;
    message = "Invalid authentication token";
  } else if (err.name === "TokenExpiredError") {
    statusCode = 401;
    message = "Authentication token has expired";
  }

  // Multer upload errors
  else if (err instanceof multer.MulterError) {
    statusCode = 400;
    if (err.code === "LIMIT_FILE_SIZE") {
      message = "Image size exceeds the 5MB limit";
    } else if (err.code === "LIMIT_UNEXPECTED_FILE") {
      message = "Unexpected file field. Upload a single image using the field name 'image'.";
    } else if (err.code === "LIMIT_FILE_COUNT") {
      message = "Only one image may be uploaded per post";
    } else {
      message = err.message || "Invalid file upload";
    }
  }

  // Express malformed JSON body error
  else if (err instanceof SyntaxError && err.status === 400 && "body" in err) {
    statusCode = 400;
    message = "Invalid JSON payload";
  }

  // Mask unexpected internal error details in production.
  if (statusCode >= 500 && process.env.NODE_ENV === "production") {
    message = "Internal server error";
  }

  const responseBody = { message };
  if (errors && errors.length > 0) {
    responseBody.errors = errors;
  }

  if (statusCode >= 500 && process.env.NODE_ENV !== "production") {
    console.error("[ERROR]", err);
  }

  return res.status(statusCode).json(responseBody);
};

module.exports = {
  notFound,
  errorHandler,
};
