/* ==========================================================
   Jeu — Génie Civil
   ========================================================== */

const NB_QUESTIONS_GC = 8;
const REPONSE_MAX_CARACTERES = 8;

const etatGC = {
  utilisateur: null,
  niveau: 1,
  parametres: null,
  questions: [],
  indexQuestion: 0,
  reponseActuelle: "",
  bonnesReponses: 0,
  tempsDebutPartie: 0,
};

const elBadgeNiveau = document.getElementById("badge-niveau");
const elCompteurQuestion = document.getElementById("compteur-question");
const elEnonce = document.getElementById("enonce");
const elEcranReponse = document.getElementById("ecran-reponse");
const elUnite = document.getElementById("unite-reponse");
const elClavier = document.getElementById("clavier-reponse");
const elZoneJeu = document.getElementById("zone-jeu");
const elZoneFin = document.getElementById("zone-fin");
const elScoreFinal = document.getElementById("score-final");
const elScoreDetail = document.getElementById("score-detail");
const elBoutonRejouer = document.getElementById("bouton-rejouer");

function entierAleatoireGC(min, max) {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

// --- Templates de problèmes ---
// Chaque template retourne { enonce, reponse, unite, decimales }

function templateChargeTotale(plage) {
  const longueur = entierAleatoireGC(2, Math.max(plage[1] / 4, 4));
  const chargeLineaire = entierAleatoireGC(50, plage[1] * 5);
  return {
    enonce: `Une poutre de ${longueur} m supporte une charge répartie de ${chargeLineaire} kg/m. Quelle est la charge totale ?`,
    reponse: longueur * chargeLineaire,
    unite: "kg",
    decimales: 0,
  };
}

function templateSurfaceRectangle(plage) {
  const longueur = entierAleatoireGC(2, plage[1]);
  const largeur = entierAleatoireGC(2, plage[1]);
  return {
    enonce: `Une dalle rectangulaire mesure ${longueur} m de long sur ${largeur} m de large. Quelle est sa surface ?`,
    reponse: longueur * largeur,
    unite: "m²",
    decimales: 0,
  };
}

function templateVolumeBeton(plage) {
  const longueur = entierAleatoireGC(2, Math.max(plage[1] / 3, 3));
  const largeur = entierAleatoireGC(2, Math.max(plage[1] / 3, 3));
  const hauteur = entierAleatoireGC(1, 5);
  return {
    enonce: `Une fondation mesure ${longueur} m × ${largeur} m avec une hauteur de ${hauteur} m. Quel est son volume ?`,
    reponse: longueur * largeur * hauteur,
    unite: "m³",
    decimales: 0,
  };
}

function templateConversionCm(plage) {
  const valeurCm = entierAleatoireGC(2, Math.max(plage[1] / 5, 5)) * 10;
  return {
    enonce: `Convertis ${valeurCm} cm en mètres.`,
    reponse: valeurCm / 100,
    unite: "m",
    decimales: 1,
  };
}

function templateChargeSurfacique(plage) {
  const surface = entierAleatoireGC(2, 10);
  const chargeSurfacique = entierAleatoireGC(50, plage[1] * 3);
  const chargeTotale = surface * chargeSurfacique;
  return {
    enonce: `Une charge totale de ${chargeTotale} kg est répartie sur une surface de ${surface} m². Quelle est la charge par m² ?`,
    reponse: chargeSurfacique,
    unite: "kg/m²",
    decimales: 0,
  };
}

function genererQuestionGC(parametres) {
  const templates = [
    templateChargeTotale,
    templateSurfaceRectangle,
    templateVolumeBeton,
    templateConversionCm,
    templateChargeSurfacique,
  ];
  const template = templates[Math.floor(Math.random() * templates.length)];
  return template(parametres.plageValeurs);
}

// --- Clavier de saisie (chiffres + virgule + effacer + valider) ---

function construireClavierGC() {
  const touches = ["1", "2", "3", "4", "5", "6", "7", "8", "9", ",", "0", "←"];
  elClavier.innerHTML = "";

  touches.forEach((touche) => {
    const bouton = document.createElement("button");
    bouton.type = "button";

    if (touche === "←") {
      bouton.className = "touche speciale";
      bouton.textContent = "←";
      bouton.addEventListener("click", effacerDernierCaractereGC);
    } else {
      bouton.className = "touche";
      bouton.textContent = touche;
      bouton.addEventListener("click", () => ajouterCaractereGC(touche));
    }

    elClavier.appendChild(bouton);
  });

  const boutonValider = document.createElement("button");
  boutonValider.type = "button";
  boutonValider.className = "touche valider";
  boutonValider.id = "bouton-valider";
  boutonValider.textContent = "Valider";
  boutonValider.disabled = true;
  boutonValider.addEventListener("click", validerReponseGC);
  elClavier.appendChild(boutonValider);
}

function ajouterCaractereGC(caractere) {
  if (etatGC.reponseActuelle.length >= REPONSE_MAX_CARACTERES) return;
  if (caractere === "," && etatGC.reponseActuelle.includes(",")) return;
  etatGC.reponseActuelle += caractere;
  rafraichirEcranReponseGC();
}

function effacerDernierCaractereGC() {
  etatGC.reponseActuelle = etatGC.reponseActuelle.slice(0, -1);
  rafraichirEcranReponseGC();
}

function rafraichirEcranReponseGC() {
  elEcranReponse.textContent = etatGC.reponseActuelle;
  elEcranReponse.classList.toggle("vide", etatGC.reponseActuelle.length === 0);
  document.getElementById("bouton-valider").disabled = etatGC.reponseActuelle.length === 0;
}

function afficherQuestionCouranteGC() {
  const question = etatGC.questions[etatGC.indexQuestion];
  elEnonce.textContent = question.enonce;
  elUnite.textContent = question.unite;
  elCompteurQuestion.textContent = `Question ${etatGC.indexQuestion + 1} / ${NB_QUESTIONS_GC}`;
  etatGC.reponseActuelle = "";
  rafraichirEcranReponseGC();
}

function validerReponseGC() {
  if (etatGC.reponseActuelle.length === 0) return;

  const question = etatGC.questions[etatGC.indexQuestion];
  const saisieNumerique = parseFloat(etatGC.reponseActuelle.replace(",", "."));
  const correcte = Math.abs(saisieNumerique - question.reponse) < 0.05;

  if (correcte) etatGC.bonnesReponses += 1;

  etatGC.indexQuestion += 1;

  if (etatGC.indexQuestion >= NB_QUESTIONS_GC) {
    terminerPartieGC();
  } else {
    afficherQuestionCouranteGC();
  }
}

async function terminerPartieGC() {
  const dureeSecondes = Math.round((Date.now() - etatGC.tempsDebutPartie) / 1000);
  const score = Math.round((etatGC.bonnesReponses / NB_QUESTIONS_GC) * 100);

  await supabaseClient.from("parties").insert({
    utilisateur_id: etatGC.utilisateur.id,
    jeu: "genie_civil",
    score,
    duree_secondes: dureeSecondes,
    niveau: etatGC.niveau,
  });

  elZoneJeu.style.display = "none";
  elZoneFin.style.display = "block";
  elScoreFinal.textContent = score + "%";
  elScoreDetail.textContent = `${etatGC.bonnesReponses} bonnes réponses sur ${NB_QUESTIONS_GC} — niveau ${etatGC.niveau}`;
}

async function demarrerPartieGC() {
  etatGC.utilisateur = utilisateurConnecte();

  if (!etatGC.utilisateur) {
    window.location.href = "index.html";
    return;
  }

  elZoneFin.style.display = "none";
  elZoneJeu.style.display = "block";

  const { niveau, parametres } = await obtenirParametresJeu(etatGC.utilisateur.id, "genie_civil");
  etatGC.niveau = niveau;
  etatGC.parametres = parametres;
  etatGC.indexQuestion = 0;
  etatGC.bonnesReponses = 0;
  etatGC.tempsDebutPartie = Date.now();
  etatGC.questions = Array.from({ length: NB_QUESTIONS_GC }, () => genererQuestionGC(parametres));

  elBadgeNiveau.textContent = "Niveau " + niveau;

  construireClavierGC();
  afficherQuestionCouranteGC();
}

elBoutonRejouer.addEventListener("click", demarrerPartieGC);

demarrerPartieGC();
