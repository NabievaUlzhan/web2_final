const list = document.getElementById("recipe-list");

axios.defaults.withCredentials = true;

function getImage(category) {
  switch (category) {
    case "Dessert":
      return "https://www.svgrepo.com/show/874/cheese.svg";
    case "First course":
      return "https://www.svgrepo.com/show/39679/bowl.svg";
    case "Main course":
      return "https://www.svgrepo.com/show/24765/food.svg";
    case "Drinks":
      return "https://www.svgrepo.com/show/873/frappe.svg";
    default:
      return "https://www.svgrepo.com/show/24765/food.svg";
  }
}

function updateRecipe(id) {
  window.location.href = `/api/updateRecipe?id=${id}`;
}
function getRecipe(id) {
  window.location.href = `/api/recipes/getOne/${id}`;
}

function deleteRecipe(id) {
  axios
    .delete(`/api/recipes/${id}`)
    .then(() => renderData())
    .catch((err) => alert(err?.response?.data?.message || "Delete failed"));
}

function removeFromFavourite(id) {
  axios
    .delete(`/api/favourites/${id}`)
    .then(() => renderData())
    .catch((err) => alert(err?.response?.data?.message || "Failed to remove favourite"));
}

async function renderData(page = 1) {
  try {
    const res = await axios.get(`/api/favourites?page=${page}&limit=50`);
    const recipes = res.data.items || [];

    list.innerHTML = "";

    if (!recipes.length) {
      list.innerHTML = `<p id='error'>You have no favourite recipes. <a href="/api/recipes" style="text-decoration: underline;">Go to recipes</a></p>`;
      return;
    }

    recipes.forEach((recipe) => {
      list.innerHTML += `
        <div class="recipe__card">
          <div id="flex-start">
            <img id="food" src="${getImage(recipe.category)}" alt="">
            <img onclick="removeFromFavourite('${recipe._id}')" id="favourite" src="https://www.svgrepo.com/show/474891/like.svg">
          </div>

          <h5 class="name">${recipe.name}</h5>

          <div id="flex">
            <p>Type: ${recipe.type || "-"}</p>
            <p>Cooking time: ${recipe.cookingTime || "-"} min</p>
          </div>

          <div id="flex"><p>Category: ${recipe.category || "-"}</p></div>
          <div id="flex"><p>Cuisine: ${recipe.cuisine || "-"}</p></div>

          <div class="recipe__card-center">
            <div class="recipe__card-dif">${recipe.difficulty || "-"}</div>
            <img id="star" src="https://www.svgrepo.com/show/452106/star.svg" alt="">
          </div>

          <button onclick="getRecipe('${recipe._id}')">Know more</button>
          <button onclick="updateRecipe('${recipe._id}')">Update</button>
          <button onclick="deleteRecipe('${recipe._id}')">Delete</button>
        </div>
      `;
    });
  } catch (err) {
    if (err?.response?.status === 401) {
      list.innerHTML = `<p id='error'>Please <a href="/api/login" style="text-decoration: underline;">login</a> to see favourites.</p>`;
      return;
    }
    console.error(err);
  }
}

renderData();
