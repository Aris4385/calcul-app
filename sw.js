/* ==========================================================
   Service Worker — Calculus
   ----------------------------------------------------------
   Met en cache les fichiers de l'application pour qu'elle
   fonctionne même sans connexion internet (une fois ouverte
   au moins une fois avec une connexion active).
   ========================================================== */

const NOM_CACHE = "calculus-v1";

const FICHIERS_A_METTRE_EN_CACHE = [
  "index.html",
  "inscription.html",
  "accueil.html",
  "progression.html",
  "jeu-speed-calcul.html",
  "jeu-memoire.html",
  "jeu-genie-civil.html",
  "css/style.css",
  "js/core/supabase-config.js",
  "js/core/auth.js",
  "js/core/keypad.js",
  "js/core/moteur-difficulte.js",
  "js/ui/accueil.js",
  "js/ui/progression.js",
  "js/games/speed-calcul.js",
  "js/games/memoire.js",
  "js/games/genie-civil.js",
  "manifest.json",
  "icones/icon-192.png",
  "icones/icon-512.png",
];

// Installation : on met en cache les fichiers de l'app
self.addEventListener("install", (evenement) => {
  evenement.waitUntil(
    caches.open(NOM_CACHE).then((cache) => cache.addAll(FICHIERS_A_METTRE_EN_CACHE))
  );
  self.skipWaiting();
});

// Activation : on supprime les anciens caches
self.addEventListener("activate", (evenement) => {
  evenement.waitUntil(
    caches.keys().then((noms) =>
      Promise.all(
        noms
          .filter((nom) => nom !== NOM_CACHE)
          .map((nom) => caches.delete(nom))
      )
    )
  );
  self.clients.claim();
});

// Requêtes réseau : on sert depuis le cache, sinon on va chercher sur le réseau
// (les appels à Supabase passent par un autre domaine et ne sont pas mis en cache ici)
self.addEventListener("fetch", (evenement) => {
  const url = new URL(evenement.request.url);

  // On ne met en cache que les fichiers de notre propre site
  if (url.origin !== self.location.origin) return;

  evenement.respondWith(
    caches.match(evenement.request).then((reponseEnCache) => {
      return (
        reponseEnCache ||
        fetch(evenement.request).catch(() => caches.match("index.html"))
      );
    })
  );
});
