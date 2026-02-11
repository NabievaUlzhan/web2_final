const list = document.getElementById("recipe-list");
const category = new URLSearchParams(window.location.search).get("category");

axios.defaults.withCredentials = true;

let currentPage = 1;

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
    .then(() => renderData(currentPage))
    .catch((err) => alert(err?.response?.data?.message || "Delete failed"));
}

function addToFavourite(id) {
  axios
    .post(`/api/favourites/${id}`)
    .then(() => renderData(currentPage))
    .catch((err) => alert(err?.response?.data?.message || "Failed to add favourite"));
}

function removeFromFavourite(id) {
  axios
    .delete(`/api/favourites/${id}`)
    .then(() => renderData(currentPage))
    .catch((err) => alert(err?.response?.data?.message || "Failed to remove favourite"));
}

function favouriteIcon(isFav, id) {
  if (isFav) {
    return `<img onclick="removeFromFavourite('${id}')" id="favourite" src="https://www.svgrepo.com/show/474891/like.svg">`;
  }
  return `<img onclick="addToFavourite('${id}')" id="favourite" src="https://www.svgrepo.com/show/474892/like-placeholder.svg">`;
}

async function renderData(page = 1) {
  try {
    currentPage = page; 

    const url = category
      ? `/api/recipes/data?page=${page}&limit=10&category=${encodeURIComponent(category)}`
      : `/api/recipes/data?page=${page}&limit=10`;

    const recipesRes = await axios.get(url);
    const recipes = recipesRes.data.items || [];

    let favSet = new Set();
    try {
      const favRes = await axios.get(`/api/favourites?page=1&limit=200`);
      const favItems = favRes.data.items || [];
      favSet = new Set(favItems.map((r) => r._id));
    } catch (e) {
      favSet = new Set();
    }

    list.innerHTML = "";

    recipes.forEach((recipe) => {
      const isFav = favSet.has(recipe._id);

      list.innerHTML += `
        <div class="recipe__card">
          <div id="flex-start">
            <img id="food" src="${getImage(recipe.category)}" alt="">
            ${favouriteIcon(isFav, recipe._id)}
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

    if (!recipes.length) {
      list.innerHTML = `<p id='error'>No recipe yet. <a href="/api/createRecipe" style="text-decoration: underline;">You may create new</a></p>`;
    }

    document.getElementById('page-number').textContent = `Page ${currentPage}`;
    document.getElementById('prev-page').disabled = currentPage === 1;
    document.getElementById('next-page').disabled = recipesRes.data.items.length < 10; 

  } catch (err) {
    console.error(err);
  }
}

renderData();