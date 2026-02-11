const mongoose = require("mongoose");

const recipeSchema = new mongoose.Schema(
  {
    name: { type: String, required: true },
    cuisine: { type: String, required: true },
    type: { type: String, required: true },
    cookingTime: { type: Number },
    difficulty: { type: String },
    category: { type: String },
    ingredients: { type: String, required: true },
    instructions: { type: String, required: true },

    ownerId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true }
  },
  { timestamps: true }
);

module.exports = mongoose.model("Recipe", recipeSchema);
