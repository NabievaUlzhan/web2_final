const express = require("express");
const { requireAuth } = require("../middleware/authMiddleware");
const favouriteController = require("../controllers/favouriteController");

const router = express.Router();

router.get("/favourites", requireAuth, favouriteController.getMyFavourites);
router.post("/favourites/:recipeId", requireAuth, favouriteController.addFavourite);
router.delete("/favourites/:recipeId", requireAuth, favouriteController.removeFavourite);

module.exports = router;
