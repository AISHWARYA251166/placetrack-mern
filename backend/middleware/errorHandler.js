const errorHandler = (err, req, res, next) => {
    console.error(err.stack);
  
    // Handle invalid MongoDB ObjectId (e.g., /api/applications/123)
    if (err.name === "CastError") {
      return res.status(400).json({ message: "Invalid application ID format" });
    }
  
    // Handle Mongoose validation errors
    if (err.name === "ValidationError") {
      const messages = Object.values(err.errors).map((val) => val.message);
      return res.status(400).json({ message: messages.join(", ") });
    }
  
    res.status(err.statusCode || 500).json({
      message: err.message || "Internal Server Error",
    });
  };
  
  module.exports = errorHandler;