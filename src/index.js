let btn = document.getElementById("btn-temp");

btn.addEventListener("click", () => {
  document
    .querySelectorAll(".hideable-search")
    .forEach((el) => el.classList.remove("hidden"));
});
