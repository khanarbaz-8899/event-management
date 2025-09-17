const jwt = require("jsonwebtoken");

// 🔹 Authentication Middleware
const authMiddleware = (req, res, next) => {
  console.log("🔍 Auth middleware triggered");
  console.log("Headers:", req.headers);
  
  const authHeader = req.header("Authorization");
  console.log("Auth header:", authHeader);

  if (!authHeader || !authHeader.startsWith("Bearer ")) { // Note the space after Bearer
    console.log("❌ No valid Bearer token");
    return res.status(401).json({ message: "Unauthorized: Token not provided" });
  }

  const token = authHeader.split(" ")[1];
  console.log("Extracted token:", token ? "Present" : "Empty");
  console.log("Token length:", token ? token.length : 0);
  console.log("JWT_SECRET exists:", !!process.env.JWT_SECRET);

  if (!token) {
    console.log("❌ Token is empty after split");
    return res.status(401).json({ message: "Unauthorized: Empty token" });
  }

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    console.log("✅ Token verified successfully");
    console.log("Decoded user:", decoded);
    req.user = decoded; // { id, role }
    next();
  } catch (error) {
    console.error("❌ JWT Verification Error:", error.name, "-", error.message);
    return res.status(401).json({ 
      message: "Unauthorized: Invalid token",
      error: error.message 
    });
  }
};

// 🔹 Role-based Access Middleware
const isAdmin = (req, res, next) => {
  console.log("👑 Admin check for user:", req.user);
  
  if (req.user && req.user.role === "admin") {
    console.log("✅ Admin access granted");
    return next();
  }
  
  console.log("❌ Admin access denied. User role:", req.user?.role);
  return res.status(403).json({ message: "Forbidden: Admins only" });
};

module.exports = { authMiddleware, isAdmin };