document.getElementById("regForm").addEventListener("submit", async (e) => {
  e.preventDefault();

  const email = document.getElementById("email").value;
  const username = document.getElementById("username").value;
  const password = document.getElementById("password").value;
  const confirmPassword = document.getElementById("confirmPassword").value;

  try {
    await axios.post("/auth/register", { email, username, password, confirmPassword });
    alert("Registered! You are logged in now.");
    window.location.href = "/api/createRecipe";
  } catch (err) {
    alert(err?.response?.data?.message || "Register error");
  }
})