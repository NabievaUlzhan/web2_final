const express = require("express")
const recipeController = require("../controllers/recipeController")
const { requireAuth, requireOwnerOrAdmin } = require("../middleware/authMiddleware")
const router = express.Router()

// Protected write endpoints
router.post("/recipes", requireAuth, recipeController.createRecipe)
router.put("/recipes/:id", requireAuth, requireOwnerOrAdmin, recipeController.updateRecipe)
router.delete("/recipes/:id", requireAuth, requireOwnerOrAdmin, recipeController.deleteRecipe)

router.get("/recipes/data", recipeController.getAllRecipes)
router.get("/recipes/data/:id", recipeController.getRecipeById)

// router.post("/recipes", recipeController.createRecipe)
// router.put("/recipes/:id", recipeController.updateRecipe)
// router.delete("/recipes/:id", recipeController.deleteRecipe)

module.exports = router