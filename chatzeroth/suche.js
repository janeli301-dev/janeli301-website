// Suche: blendet Kapitel aus, in denen das Wort nicht vorkommt
  const feld = document.getElementById("such");
  const kapitel = Array.from(document.querySelectorAll(".raster section"));
  const leer = document.getElementById("leer");
  feld.addEventListener("input", () => {
    const q = feld.value.trim().toLowerCase();
    let treffer = 0;
    kapitel.forEach(k => {
      const passt = !q || (k.textContent + " " + (k.dataset.tags || "")).toLowerCase().includes(q);
      k.hidden = !passt;
      if (passt) treffer++;
    });
    leer.style.display = treffer ? "none" : "block";
  });
