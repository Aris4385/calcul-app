/* ==========================================================
   Écran d'accueil — logique
   ========================================================== */

const JOURS_FR = ["dimanche", "lundi", "mardi", "mercredi", "jeudi", "vendredi", "samedi"];
const MOIS_FR = [
  "janvier", "février", "mars", "avril", "mai", "juin",
  "juillet", "août", "septembre", "octobre", "novembre", "décembre",
];

function formaterDateDuJour() {
  const maintenant = new Date();
  const jour = JOURS_FR[maintenant.getDay()];
  const mois = MOIS_FR[maintenant.getMonth()];
  return `${jour} ${maintenant.getDate()} ${mois}`;
}

/**
 * Récupère les statistiques globales de l'utilisateur à partir
 * de la table "parties". Retourne des valeurs à 0 si aucune
 * partie n'a encore été jouée (les jeux arrivent aux étapes suivantes).
 */
async function chargerResume(utilisateurId) {
  const { data, error } = await supabaseClient
    .from("parties")
    .select("score, date")
    .eq("utilisateur_id", utilisateurId);

  if (error || !data) {
    return { partiesJouees: 0, meilleurScore: 0, joursActifs: 0 };
  }

  const partiesJouees = data.length;
  const meilleurScore = data.reduce((max, p) => Math.max(max, p.score), 0);
  const joursUniques = new Set(data.map((p) => new Date(p.date).toDateString()));

  return {
    partiesJouees,
    meilleurScore,
    joursActifs: joursUniques.size,
  };
}

async function initialiserAccueil() {
  const utilisateur = utilisateurConnecte();

  if (!utilisateur) {
    window.location.href = "index.html";
    return;
  }

  document.getElementById("nom-utilisateur").textContent = utilisateur.nom;
  document.getElementById("date-jour").textContent = formaterDateDuJour();

  const resume = await chargerResume(utilisateur.id);
  document.getElementById("stat-parties").textContent = resume.partiesJouees;
  document.getElementById("stat-meilleur-score").textContent = resume.meilleurScore;
  document.getElementById("stat-jours").textContent = resume.joursActifs;

  document.getElementById("bouton-deconnexion").addEventListener("click", () => {
    deconnecter();
    window.location.href = "index.html";
  });
}

initialiserAccueil();
