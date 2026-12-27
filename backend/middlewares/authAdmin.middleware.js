import jwt from "jsonwebtoken";
import BlacklistedToken from "../models/blacklistToken.model.js";

export const authAdminMiddleware = async (req, res, next) => {
  try {
    const authHeader = req.headers.authorization;

    if (!authHeader || !authHeader.startsWith("Bearer ")) {
      return res.status(401).json({
        success: false,
        msg: "Authentication required"
      });
    }

    const token = authHeader.split(" ")[1];

    const isBlacklisted = await BlacklistedToken.exists({ token });
    if (isBlacklisted) {
      return res.status(401).json({
        success: false,
        msg: "Token has been revoked"
      });
    }

    const decoded = jwt.verify(
      token,
      process.env.JWT_SECRET
    );

    req.user = decoded;

    next();

  } catch (error) {
    return res.status(401).json({
      success: false,
      msg: "Invalid or expired token"
    });
  }
};