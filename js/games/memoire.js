/* ==========================================================
   Jeu — Mémoire (séquences de chiffres)
   ========================================================== */

const NB_RONDES = 5;
const PAUSE_ENTRE_CHIFFRES_MS = 250;
const PAUSE_AVANT_DEPART_MS = 1200;

const etatMemoire = {
  utilisateur: null,
  niveau: 1,
  parametres: null,
  ronde: 0,
  bonnesRondes: 0,
  sequenceActuelle: [],
  tempsDebutPartie: 0,
  clavierRappel: null,
};

const elCompteurRonde = document.getElementById("compteur-ronde");
const elBadgeNiveau = document.getElementById("badge-niveau");
const elMessageEtat = document.getElementById("message-etat");
const elZoneMemorisation = document.getElementById("zone-memorisation");
const elGrandChiffre = document.getElementById("grand-chiffre");
const elZoneRappel = document.getElementById("zone-rappel");
const elAffichageRappel = document.getElementById("affichage-rappel");
const elClavierRappel = document.getElementById("clavier-rappel");
const elZoneJeu = document.getElementById("zone-jeu");
const elZoneFin = document.getElementById("zone-fin");
const elScoreFinal = document.getElementById("score-final");
const elScoreDetail = document.getElementById("score-detail");
const elBoutonRejouer = document.getElementById("bouton-rejouer");

function attendre(ms) {
  return new Promise((resoudre) => setTimeout(resoudre, ms));
}

function genererSequence(longueur) {
  return Array.from({ length: longueur }, () => Math.floor(Math.random() * 10));
}

async function jouerRonde() {
  etatMemoire.ronde += 1;
  elCompteurRonde.textContent = `Ronde ${etatMemoire.ronde} / ${NB_RONDES}`;

  const longueur = etatMemoire.parametres.longueurSequence;
  etatMemoire.sequenceActuelle = genererSequence(longueur);

  // Phase 1 : mémorisation
  elZoneRappel.style.display = "none";
  elZoneMemorisation.style.display = "block";
  elMessageEtat.textContent = "Mémorise bien...";
  elGrandChiffre.textContent = "";

  await attendre(PAUSE_AVANT_DEPART_MS);

  for (const chiffre of etatMemoire.sequenceActuelle) {
    elGrandChiffre.textContent = chiffre;
    await attendre(etatMemoire.parametres.tempsAffichageParChiffre);
    elGrandChiffre.textContent = "";
    await attendre(PAUSE_ENTRE_CHIFFRES_MS);
  }

  // Phase 2 : rappel
  elZoneMemorisation.style.display = "none";
  elZoneRappel.style.display = "block";
  elMessageEtat.textContent = "À toi de retaper la séquence";

  demarrerClavierRappel(longueur);
}

function demarrerClavierRappel(longueur) {
  elClavierRappel.innerHTML = "";
  elAffichageRappel.innerHTML = "";

  etatMemoire.clavierRappel = new Clavier({
    conteneurAffichage: elAffichageRappel,
    conteneurTouches: elClavierRappel,
    longueur: longueur,
    surComplet: (saisie) => validerRonde(saisie),
  });
}

function validerRonde(saisie) {
  const reponseAttendue = etatMemoire.sequenceActuelle.join("");
  const correcte = saisie === reponseAttendue;

  if (correcte) etatMemoire.bonnesRondes += 1;

  elMessageEtat.textContent = correcte ? "Bien joué !" : `Raté — c'était ${reponseAttendue}`;

  setTimeout(() => {
    if (etatMemoire.ronde >= NB_RONDES) {
      terminerPartie();
    } else {
      jouerRonde();
    }
  }, 1100);
}

async function terminerPartie() {
  const dureeSecondes = Math.round((Date.now() - etatMemoire.tempsDebutPartie) / 1000);
  const score = Math.round((etatMemoire.bonnesRondes / NB_RONDES) * 100);

  await supabaseClient.from("parties").insert({
    utilisateur_id: etatMemoire.utilisateur.id,
    jeu: "memoire",
    score,
    duree_secondes: dureeSecondes,
    niveau: etatMemoire.niveau,
  });

  elZoneJeu.style.display = "none";
  elZoneFin.style.display = "block";
  elScoreFinal.textContent = score + "%";
  elScoreDetail.textContent = `${etatMemoire.bonnesRondes} séquences correctes sur ${NB_RONDES} — niveau ${etatMemoire.niveau}`;
}

async function demarrerPartie() {
  etatMemoire.utilisateur = utilisateurConnecte();

  if (!etatMemoire.utilisateur) {
    window.location.href = "index.html";
    return;
  }

  elZoneFin.style.display = "none";
  elZoneJeu.style.display = "block";

  const { niveau, parametres } = await obtenirParametresJeu(etatMemoire.utilisateur.id, "memoire");
  etatMemoire.niveau = niveau;
  etatMemoire.parametres = parametres;
  etatMemoire.ronde = 0;
  etatMemoire.bonnesRondes = 0;
  etatMemoire.tempsDebutPartie = Date.now();

  elBadgeNiveau.textContent = "Niveau " + niveau;

  jouerRonde();
}

elBoutonRejouer.addEventListener("click", demarrerPartie);

demarrerPartie();
