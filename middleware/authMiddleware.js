const User = require("../models/User");
const Recipe = require("../models/Recipe");

// Must be logged in (session-based)
async function requireAuth(req, res, next) {
  try {
    if (!req.session || !req.session.userId) {
      return res.status(401).json({ message: "Unauthorized" });
    }

    const user = await User.findById(req.session.userId).select("_id username email role");
    if (!user) {
      return res.status(401).json({ message: "Unauthorized" });
    }

    req.user = user;
    next();
  } catch (err) {
    console.error(err);
    return res.status(500).json({ message: "Server error" });
  }
}

// Role-based access
function requireRole(role) {
  return (req, res, next) => {
    if (!req.user) return res.status(401).json({ message: "Unauthorized" });
    if (req.user.role !== role) return res.status(403).json({ message: "Forbidden" });
    next();
  };
}

// User can modify only their own recipe, admin can modify any
async function requireOwnerOrAdmin(req, res, next) {
  try {
    const recipe = await Recipe.findById(req.params.id).select("ownerId");
    if (!recipe) return res.status(404).json({ message: "Recipe not found" });

    const isOwner = String(recipe.ownerId) === String(req.user._id);
    const isAdmin = req.user.role === "admin";

    if (!isOwner && !isAdmin) {
      return res.status(403).json({ message: "Forbidden" });
    }

    next();
  } catch (err) {
    console.error(err);
    return res.status(500).json({ message: "Server error" });
  }
}

module.exports = { requireAuth, requireRole, requireOwnerOrAdmin };
