/* ==========================================================
   Clavier numérique — saisie du PIN à 4 chiffres
   ----------------------------------------------------------
   Usage :
   const clavier = new Clavier({
     conteneurAffichage: document.getElementById("affichage-pin"),
     conteneurTouches: document.getElementById("clavier"),
     longueur: 4,
     surComplet: (pin) => { ... }   // appelé quand les 4 chiffres sont saisis
   });
   clavier.reinitialiser();
   clavier.valeur    // le PIN actuellement saisi
   ========================================================== */

class Clavier {
  constructor({ conteneurAffichage, conteneurTouches, longueur = 4, surComplet }) {
    this.conteneurAffichage = conteneurAffichage;
    this.conteneurTouches = conteneurTouches;
    this.longueur = longueur;
    this.surComplet = surComplet;
    this.valeur = "";

    this._dessinerAffichage();
    this._dessinerTouches();
  }

  reinitialiser() {
    this.valeur = "";
    this._dessinerAffichage();
  }

  _dessinerAffichage() {
    this.conteneurAffichage.innerHTML = "";
    for (let i = 0; i < this.longueur; i++) {
      const rempli = i < this.valeur.length;
      const case_ = document.createElement("div");
      case_.className = "chiffre-pin " + (rempli ? "rempli" : "vide");
      case_.textContent = rempli ? "●" : "";
      this.conteneurAffichage.appendChild(case_);
    }
  }

  _dessinerTouches() {
    const disposition = ["1", "2", "3", "4", "5", "6", "7", "8", "9", "effacer", "0", "supprimer"];
    this.conteneurTouches.innerHTML = "";

    disposition.forEach((touche) => {
      const bouton = document.createElement("button");
      bouton.type = "button";

      if (touche === "effacer") {
        bouton.className = "touche speciale";
        bouton.textContent = "Effacer";
        bouton.setAttribute("aria-label", "Effacer le code");
        bouton.addEventListener("click", () => this._effacerTout());
      } else if (touche === "supprimer") {
        bouton.className = "touche speciale";
        bouton.textContent = "←";
        bouton.setAttribute("aria-label", "Supprimer le dernier chiffre");
        bouton.addEventListener("click", () => this._supprimerDernier());
      } else {
        bouton.className = "touche";
        bouton.textContent = touche;
        bouton.setAttribute("aria-label", "Chiffre " + touche);
        bouton.addEventListener("click", () => this._ajouterChiffre(touche));
      }

      this.conteneurTouches.appendChild(bouton);
    });
  }

  _ajouterChiffre(chiffre) {
    if (this.valeur.length >= this.longueur) return;
    this.valeur += chiffre;
    this._dessinerAffichage();

    if (this.valeur.length === this.longueur && typeof this.surComplet === "function") {
      this.surComplet(this.valeur);
    }
  }

  _supprimerDernier() {
    this.valeur = this.valeur.slice(0, -1);
    this._dessinerAffichage();
  }

  _effacerTout() {
    this.valeur = "";
    this._dessinerAffichage();
  }
}
