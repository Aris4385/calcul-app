/* ==========================================================
   Jeu — Speed Calcul
   ========================================================== */

const NB_QUESTIONS = 10;
const REPONSE_MAX_CHIFFRES = 5;

const etat = {
  utilisateur: null,
  niveau: 1,
  parametres: null,
  questions: [],
  indexQuestion: 0,
  reponseActuelle: "",
  bonnesReponses: 0,
  tempsRestantMs: 0,
  minuteur: null,
  tempsDebutPartie: 0,
};

// --- Éléments DOM ---
const elBadgeNiveau = document.getElementById("badge-niveau");
const elCompteurQuestion = document.getElementById("compteur-question");
const elBarreRemplissage = document.getElementById("barre-remplissage");
const elEquation = document.getElementById("equation");
const elEcranReponse = document.getElementById("ecran-reponse");
const elClavier = document.getElementById("clavier-reponse");
const elZoneJeu = document.getElementById("zone-jeu");
const elZoneFin = document.getElementById("zone-fin");
const elScoreFinal = document.getElementById("score-final");
const elScoreDetail = document.getElementById("score-detail");
const elBoutonRejouer = document.getElementById("bouton-rejouer");

function entierAleatoire(min, max) {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

function genererQuestion(parametres) {
  const operations = parametres.operations;
  const operation = operations[Math.floor(Math.random() * operations.length)];
  let a, b, resultat;

  if (operation === "+") {
    a = entierAleatoire(1, parametres.max);
    b = entierAleatoire(1, parametres.max);
    resultat = a + b;
  } else if (operation === "-") {
    a = entierAleatoire(1, parametres.max);
    b = entierAleatoire(1, parametres.max);
    if (b > a) [a, b] = [b, a]; // on évite les résultats négatifs
    resultat = a - b;
  } else if (operation === "×") {
    a = entierAleatoire(1, Math.min(parametres.max, 12));
    b = entierAleatoire(1, Math.min(parametres.max, 12));
    resultat = a * b;
  } else {
    // division, toujours un résultat entier exact
    b = entierAleatoire(2, 12);
    resultat = entierAleatoire(1, Math.max(Math.floor(parametres.max / b), 1));
    a = b * resultat;
  }

  return { a, b, operation, resultat };
}

function construireClavier() {
  const touches = ["1", "2", "3", "4", "5", "6", "7", "8", "9", "←", "0", "valider"];
  elClavier.innerHTML = "";

  touches.forEach((touche) => {
    const bouton = document.createElement("button");
    bouton.type = "button";

    if (touche === "valider") {
      bouton.className = "touche valider";
      bouton.textContent = "Valider";
      bouton.id = "bouton-valider";
      bouton.disabled = true;
      bouton.addEventListener("click", validerReponse);
    } else if (touche === "←") {
      bouton.className = "touche speciale";
      bouton.textContent = "←";
      bouton.setAttribute("aria-label", "Effacer le dernier chiffre");
      bouton.addEventListener("click", effacerDernierChiffre);
    } else {
      bouton.className = "touche";
      bouton.textContent = touche;
      bouton.addEventListener("click", () => ajouterChiffre(touche));
    }

    elClavier.appendChild(bouton);
  });
}

function ajouterChiffre(chiffre) {
  if (etat.reponseActuelle.length >= REPONSE_MAX_CHIFFRES) return;
  etat.reponseActuelle += chiffre;
  rafraichirEcranReponse();
}

function effacerDernierChiffre() {
  etat.reponseActuelle = etat.reponseActuelle.slice(0, -1);
  rafraichirEcranReponse();
}

function rafraichirEcranReponse() {
  elEcranReponse.textContent = etat.reponseActuelle;
  elEcranReponse.classList.toggle("vide", etat.reponseActuelle.length === 0);
  document.getElementById("bouton-valider").disabled = etat.reponseActuelle.length === 0;
}

function afficherQuestionCourante() {
  const question = etat.questions[etat.indexQuestion];
  elEquation.textContent = `${question.a} ${question.operation} ${question.b}`;
  elCompteurQuestion.textContent = `Question ${etat.indexQuestion + 1} / ${NB_QUESTIONS}`;
  etat.reponseActuelle = "";
  rafraichirEcranReponse();
  demarrerMinuteur();
}

function demarrerMinuteur() {
  clearInterval(etat.minuteur);
  const dureeTotaleMs = etat.parametres.tempsParQuestion * 1000;
  etat.tempsRestantMs = dureeTotaleMs;

  elBarreRemplissage.style.width = "100%";
  elBarreRemplissage.classList.remove("urgence");

  etat.minuteur = setInterval(() => {
    etat.tempsRestantMs -= 100;
    const pourcentage = Math.max(0, (etat.tempsRestantMs / dureeTotaleMs) * 100);
    elBarreRemplissage.style.width = pourcentage + "%";

    if (pourcentage < 25) {
      elBarreRemplissage.classList.add("urgence");
    }

    if (etat.tempsRestantMs <= 0) {
      clearInterval(etat.minuteur);
      passerQuestionSuivante(false);
    }
  }, 100);
}

function validerReponse() {
  if (etat.reponseActuelle.length === 0) return;
  clearInterval(etat.minuteur);

  const question = etat.questions[etat.indexQuestion];
  const correcte = parseInt(etat.reponseActuelle, 10) === question.resultat;
  passerQuestionSuivante(correcte);
}

function passerQuestionSuivante(correcte) {
  if (correcte) etat.bonnesReponses += 1;

  etat.indexQuestion += 1;

  if (etat.indexQuestion >= NB_QUESTIONS) {
    terminerPartie();
  } else {
    afficherQuestionCourante();
  }
}

async function terminerPartie() {
  clearInterval(etat.minuteur);

  const dureeSecondes = Math.round((Date.now() - etat.tempsDebutPartie) / 1000);
  const score = Math.round((etat.bonnesReponses / NB_QUESTIONS) * 100);

  await supabaseClient.from("parties").insert({
    utilisateur_id: etat.utilisateur.id,
    jeu: "speed_calcul",
    score,
    duree_secondes: dureeSecondes,
    niveau: etat.niveau,
  });

  elZoneJeu.style.display = "none";
  elZoneFin.style.display = "block";
  elScoreFinal.textContent = score + "%";
  elScoreDetail.textContent = `${etat.bonnesReponses} bonnes réponses sur ${NB_QUESTIONS} — niveau ${etat.niveau}`;
}

async function demarrerPartie() {
  etat.utilisateur = utilisateurConnecte();

  if (!etat.utilisateur) {
    window.location.href = "index.html";
    return;
  }

  elZoneFin.style.display = "none";
  elZoneJeu.style.display = "block";

  const { niveau, parametres } = await obtenirParametresJeu(etat.utilisateur.id, "speed_calcul");
  etat.niveau = niveau;
  etat.parametres = parametres;
  etat.indexQuestion = 0;
  etat.bonnesReponses = 0;
  etat.tempsDebutPartie = Date.now();
  etat.questions = Array.from({ length: NB_QUESTIONS }, () => genererQuestion(parametres));

  elBadgeNiveau.textContent = "Niveau " + niveau;

  construireClavier();
  afficherQuestionCourante();
}

elBoutonRejouer.addEventListener("click", demarrerPartie);

demarrerPartie();
