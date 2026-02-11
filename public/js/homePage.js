document.addEventListener("DOMContentLoaded", async () => {
  const title = document.getElementById("main__title");

  if (!title) return;

  try {
    const res = await fetch("/auth/me");
    const data = await res.json();

    if (data.authenticated) {
      title.textContent = `Hello, ${data.username}`;
    }
  } catch (err) {
    console.log("Not logged in");
  }
});
