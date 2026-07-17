/* ==========================================================
   Écran de progression — logique
   ========================================================== */

const JEUX_DISPONIBLES = [
  { cle: "speed_calcul", nom: "Speed Calcul" },
  { cle: "memoire", nom: "Mémoire" },
  { cle: "genie_civil", nom: "Génie Civil" },
];

let graphiqueActuel = null;
let jeuSelectionne = "speed_calcul";
let utilisateurId = null;

function construireOnglets() {
  const conteneur = document.getElementById("onglets-jeux");
  conteneur.innerHTML = "";

  JEUX_DISPONIBLES.forEach((jeu) => {
    const bouton = document.createElement("button");
    bouton.type = "button";
    bouton.className = "onglet-jeu" + (jeu.cle === jeuSelectionne ? " actif" : "");
    bouton.textContent = jeu.nom;
    bouton.addEventListener("click", () => {
      jeuSelectionne = jeu.cle;
      construireOnglets();
      chargerEtAfficher();
    });
    conteneur.appendChild(bouton);
  });
}

function formaterDateCourte(chaineDate) {
  const date = new Date(chaineDate);
  return date.toLocaleDateString("fr-FR", { day: "2-digit", month: "2-digit" });
}

async function chargerParties(jeu) {
  const { data, error } = await supabaseClient
    .from("parties")
    .select("score, date, niveau")
    .eq("utilisateur_id", utilisateurId)
    .eq("jeu", jeu)
    .order("date", { ascending: true });

  if (error || !data) return [];
  return data;
}

function afficherStats(parties) {
  const conteneur = document.getElementById("grille-stats-detail");

  if (parties.length === 0) {
    conteneur.innerHTML = "";
    return;
  }

  const meilleurScore = parties.reduce((max, p) => Math.max(max, p.score), 0);
  const scoreMoyen = Math.round(parties.reduce((s, p) => s + p.score, 0) / parties.length);
  const niveauActuel = parties[parties.length - 1].niveau;

  conteneur.innerHTML = `
    <div class="stat-carte">
      <span class="valeur">${parties.length}</span>
      <span class="etiquette">Parties</span>
    </div>
    <div class="stat-carte">
      <span class="valeur">${meilleurScore}%</span>
      <span class="etiquette">Meilleur</span>
    </div>
    <div class="stat-carte">
      <span class="valeur">${scoreMoyen}%</span>
      <span class="etiquette">Moyenne</span>
    </div>
  `;

  document.getElementById("badge-niveau-progression").textContent = "Niveau " + niveauActuel;
}

function afficherGraphique(parties) {
  const zoneCanvas = document.getElementById("zone-canvas");
  const zoneVide = document.getElementById("message-vide");

  if (graphiqueActuel) {
    graphiqueActuel.destroy();
    graphiqueActuel = null;
  }

  if (parties.length === 0) {
    zoneCanvas.style.display = "none";
    zoneVide.style.display = "block";
    return;
  }

  zoneCanvas.style.display = "block";
  zoneVide.style.display = "none";

  const etiquettes = parties.map((p) => formaterDateCourte(p.date));
  const scores = parties.map((p) => p.score);

  const contexte = document.getElementById("graphique-progression").getContext("2d");
  graphiqueActuel = new Chart(contexte, {
    type: "line",
    data: {
      labels: etiquettes,
      datasets: [
        {
          label: "Score (%)",
          data: scores,
          borderColor: "#1f4e79",
          backgroundColor: "rgba(31, 78, 121, 0.1)",
          borderWidth: 2,
          tension: 0.25,
          fill: true,
          pointBackgroundColor: "#c1652d",
          pointRadius: 4,
        },
      ],
    },
    options: {
      responsive: true,
      plugins: { legend: { display: false } },
      scales: {
        y: { min: 0, max: 100, ticks: { stepSize: 20 } },
      },
    },
  });
}

async function chargerEtAfficher() {
  document.getElementById("badge-niveau-progression").textContent = "Niveau –";
  const parties = await chargerParties(jeuSelectionne);
  afficherStats(parties);
  afficherGraphique(parties);
}

async function initialiserProgression() {
  const utilisateur = utilisateurConnecte();

  if (!utilisateur) {
    window.location.href = "index.html";
    return;
  }

  utilisateurId = utilisateur.id;
  construireOnglets();
  await chargerEtAfficher();
}

initialiserProgression();
