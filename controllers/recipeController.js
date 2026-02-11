const Recipe = require("../models/Recipe");

function validateRecipeCreate(data) {
  const requiredFields = ["name", "cuisine", "type", "ingredients", "instructions"];
  for (const field of requiredFields) {
    if (!data[field] || String(data[field]).trim() === "") return `${field} is required`;
  }
  return null;
}

function validateRecipeUpdate(data) {
  const fields = ["name", "cuisine", "type", "ingredients", "instructions"];
  for (const f of fields) {
    if (data[f] !== undefined && String(data[f]).trim() === "") {
      return `${f} cannot be empty`;
    }
  }
  return null;
}

exports.getAllRecipes = async (req, res) => {
  try {
    const filter = {};
    if (req.query.category) {
      filter.category = req.query.category;
    }

    const page = Math.max(1, Number(req.query.page || 1));
    const limit = Math.min(50, Math.max(1, Number(req.query.limit || 10)));
    const skip = (page - 1) * limit;

    const [items, totalItems] = await Promise.all([
      Recipe.find(filter).sort({ createdAt: -1 }).skip(skip).limit(limit),
      Recipe.countDocuments(filter),
    ]);

    return res.json({
      items,
      page,
      totalPages: Math.ceil(totalItems / limit),
      totalItems,
    });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ message: "Failed to fetch recipes" });
  }
};

exports.getRecipeById = async (req, res) => {
  try {
    const recipe = await Recipe.findById(req.params.id);

    if (!recipe) {
      return res.status(404).json({ message: "Recipe not found" });
    }

    return res.json(recipe);
  } catch (err) {
    console.error(err);
    return res.status(500).json({ message: "Failed to fetch recipe" });
  }
};

exports.createRecipe = async (req, res) => {
  try {
    const error = validateRecipeCreate(req.body);
    if (error) {
      return res.status(400).json({ message: error });
    }

    const recipe = new Recipe({
      ...req.body,
      ownerId: req.user._id   
    });

    await recipe.save();
    res.status(201).json(recipe);

  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Failed to create recipe" });
  }
};

exports.updateRecipe = async (req, res) => {
  try {
    const error = validateRecipeUpdate(req.body);
    if (error) {
      return res.status(400).json({ message: error });
    }

    const updated = await Recipe.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true }
    );

    if (!updated) {
      return res.status(404).json({ message: "Recipe not found" });
    }

    res.json(updated);

  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Failed to update recipe" });
  }
};


exports.deleteRecipe = async (req, res) => {
  try {
    const deleted = await Recipe.findByIdAndDelete(req.params.id);
    if (!deleted) {
      return res.status(404).json({ message: "Recipe not found" });
    }
    return res.json({ message: "Recipe deleted" });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ message: "Failed to delete recipe" });
  }
};
