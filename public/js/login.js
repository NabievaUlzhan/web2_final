document.querySelector(".login__form").addEventListener("submit", async (e) => {
  e.preventDefault();

  const email = document.getElementById("email").value;
  const password = document.getElementById("password").value;

  try {
    await axios.post("/auth/login", { email, password });
    alert("Login successful");
    window.location.href = "/";
  } catch (err) {
    alert(err?.response?.data?.message || "Login error");
  }
})

const logoutBtn = document.querySelector(".logout__btn");

if (logoutBtn) {
  logoutBtn.addEventListener("click", async (e) => {
    e.preventDefault();

    try {
      await axios.post("/auth/logout");
      alert("Logged out");
      window.location.href = "/";
    } catch (err) {
      alert("Logout error");
    }
  });
}
