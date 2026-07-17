/* ==========================================================
   Enregistrement du Service Worker
   ========================================================== */

if ("serviceWorker" in navigator) {
  window.addEventListener("load", () => {
    navigator.serviceWorker.register("sw.js").catch((erreur) => {
      console.warn("Le Service Worker n'a pas pu s'enregistrer :", erreur);
    });
  });
}
