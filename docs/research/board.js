(() => {
  const cards = Array.from(document.querySelectorAll(".card"));
  const families = Array.from(document.querySelectorAll(".family"));
  const search = document.getElementById("q");
  const count = document.getElementById("filter-count");
  const empty = document.getElementById("empty");
  const familyButtons = Array.from(document.querySelectorAll("[data-filter-family]"));
  const fitButtons = Array.from(document.querySelectorAll("[data-filter-fit]"));
  if (!cards.length) return;

  const state = { family: "all", fit: "all", q: "" };

  for (const card of cards) {
    if (!card.dataset.search) card.dataset.search = card.textContent.replace(/\s+/g, " ").toLowerCase();
  }

  function apply() {
    let visible = 0;
    for (const card of cards) {
      const familyOk = state.family === "all" || card.dataset.family === state.family;
      const fitOk = state.fit === "all" || card.dataset.fit === state.fit;
      const queryOk = !state.q || (card.dataset.search || "").includes(state.q);
      const show = familyOk && fitOk && queryOk;
      card.hidden = !show;
      if (show) visible++;
    }
    for (const section of families) {
      section.hidden = !section.querySelector(".card:not([hidden])");
    }
    if (count) count.textContent = `Showing ${visible} of ${cards.length}`;
    if (empty) empty.hidden = visible !== 0;
  }

  const wire = (buttons, key, dataKey) => {
    for (const button of buttons) {
      button.addEventListener("click", () => {
        for (const other of buttons) other.setAttribute("aria-pressed", String(other === button));
        state[key] = button.dataset[dataKey];
        apply();
      });
    }
  };
  wire(familyButtons, "family", "filterFamily");
  wire(fitButtons, "fit", "filterFit");

  if (search) {
    search.addEventListener("input", () => {
      state.q = search.value.trim().toLowerCase();
      apply();
    });
    search.addEventListener("keydown", (event) => {
      if (event.key === "Escape") {
        search.value = "";
        state.q = "";
        apply();
      }
    });
  }

  apply();
})();
