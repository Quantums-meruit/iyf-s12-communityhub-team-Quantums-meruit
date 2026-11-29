const validateRequired = (fields) => {
  return (req, res, next) => {
    const body =
      req.body && typeof req.body === "object" && !Array.isArray(req.body)
        ? req.body
        : {};
    const missingFields = fields.filter((field) => {
      const value = body[field];
      return typeof value !== "string" || !value.trim();
    });

    if (missingFields.length > 0) {
      return res.status(400).json({
        error: "Missing or invalid required fields",
        fields: missingFields,
      });
    }

    next();
  };
};

module.exports = validateRequired;
