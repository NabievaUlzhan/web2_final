const Favourite = require("../models/Favourite");
const Recipe = require("../models/Recipe");

exports.addFavourite = async (req, res) => {
  try {
    const recipeId = req.params.recipeId;

    const exists = await Recipe.findById(recipeId).select("_id");
    if (!exists) return res.status(404).json({ message: "Recipe not found" });

    const fav = await Favourite.create({ userId: req.user._id, recipeId });
    return res.status(201).json(fav);
  } catch (e) {
    // duplicate key => already favourited
    if (e && e.code === 11000) {
      return res.status(409).json({ message: "Already in favourites" });
    }
    console.error(e);
    return res.status(400).json({ message: "Failed to add favourite" });
  }
};

exports.removeFavourite = async (req, res) => {
  try {
    const recipeId = req.params.recipeId;
    const deleted = await Favourite.findOneAndDelete({ userId: req.user._id, recipeId });
    if (!deleted) return res.status(404).json({ message: "Favourite not found" });
    return res.json({ message: "Removed from favourites" });
  } catch (e) {
    console.error(e);
    return res.status(400).json({ message: "Failed to remove favourite" });
  }
};

// List current user's favourites with pagination
exports.getMyFavourites = async (req, res) => {
  try {
    const page = Math.max(1, Number(req.query.page || 1));
    const limit = Math.min(50, Math.max(1, Number(req.query.limit || 10)));
    const skip = (page - 1) * limit;

    const [items, totalItems] = await Promise.all([
      Favourite.find({ userId: req.user._id })
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit)
        .populate("recipeId"),
      Favourite.countDocuments({ userId: req.user._id }),
    ]);

    return res.json({
      items: items.map((x) => x.recipeId),
      page,
      totalPages: Math.ceil(totalItems / limit),
      totalItems,
    });
  } catch (e) {
    console.error(e);
    return res.status(500).json({ message: "Failed to fetch favourites" });
  }
};
