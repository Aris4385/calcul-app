/* ==========================================================
   Moteur de difficulté — partagé par tous les jeux
   ========================================================== */

const NIVEAU_MIN = 1;
const NIVEAU_MAX = 10;

// Configuration des paramètres de génération par jeu et par niveau
const CONFIGURATION_JEUX = {
  speed_calcul: {
    genererParametres(niveau) {
      const plagesParNiveau = {
        1: { max: 10, operations: ["+", "-"], tempsParQuestion: 12 },
        2: { max: 20, operations: ["+", "-"], tempsParQuestion: 11 },
        3: { max: 30, operations: ["+", "-", "×"], tempsParQuestion: 10 },
        4: { max: 50, operations: ["+", "-", "×"], tempsParQuestion: 9 },
        5: { max: 100, operations: ["+", "-", "×"], tempsParQuestion: 8 },
        6: { max: 100, operations: ["+", "-", "×", "÷"], tempsParQuestion: 8 },
        7: { max: 200, operations: ["+", "-", "×", "÷"], tempsParQuestion: 7 },
        8: { max: 500, operations: ["+", "-", "×", "÷"], tempsParQuestion: 7 },
        9: { max: 1000, operations: ["+", "-", "×", "÷"], tempsParQuestion: 6 },
        10: { max: 1000, operations: ["+", "-", "×", "÷"], tempsParQuestion: 5 },
      };
      return plagesParNiveau[niveau] || plagesParNiveau[1];
    },
  },

  memoire: {
    genererParametres(niveau) {
      return {
        longueurSequence: Math.min(3 + niveau, 12),
        tempsAffichageParChiffre: Math.max(900 - niveau * 60, 300), // ms
      };
    },
  },

  genie_civil: {
    genererParametres(niveau) {
      const paliers = {
        1: { decimales: 0, plageValeurs: [1, 20] },
        2: { decimales: 0, plageValeurs: [1, 50] },
        3: { decimales: 1, plageValeurs: [1, 100] },
        4: { decimales: 1, plageValeurs: [1, 200] },
        5: { decimales: 2, plageValeurs: [1, 500] },
      };
      const cle = Math.min(niveau, 5);
      return paliers[cle];
    },
  },
};

/**
 * Calcule le taux de réussite à partir des dernières parties
 * (tableau d'objets { score } triés du plus récent au plus ancien).
 */
function calculerTauxReussite(dernieresParties, seuilBonScore = 70) {
  if (!dernieresParties || dernieresParties.length === 0) return null;
  const bonnesParties = dernieresParties.filter((p) => p.score >= seuilBonScore).length;
  return bonnesParties / dernieresParties.length;
}

/**
 * Ajuste le niveau selon le taux de réussite récent.
 * - Taux élevé (>= 0.8) -> monte d'un niveau
 * - Taux faible (<= 0.3) -> descend d'un niveau
 * - Sinon -> reste stable
 */
function ajusterNiveau(niveauActuel, tauxReussite) {
  if (tauxReussite === null) return niveauActuel;

  let nouveauNiveau = niveauActuel;
  if (tauxReussite >= 0.8) nouveauNiveau += 1;
  else if (tauxReussite <= 0.3) nouveauNiveau -= 1;

  return Math.min(NIVEAU_MAX, Math.max(NIVEAU_MIN, nouveauNiveau));
}

/**
 * Point d'entrée principal, à appeler avant de démarrer une partie.
 * Retourne { niveau, parametres } prêts à être utilisés par le jeu.
 */
async function obtenirParametresJeu(utilisateurId, jeu) {
  const { data: utilisateur } = await supabaseClient
    .from("utilisateurs")
    .select("niveau_actuel")
    .eq("id", utilisateurId)
    .single();

  const niveauActuel =
    (utilisateur && utilisateur.niveau_actuel && utilisateur.niveau_actuel[jeu]) || NIVEAU_MIN;

  const { data: dernieresParties } = await supabaseClient
    .from("parties")
    .select("score")
    .eq("utilisateur_id", utilisateurId)
    .eq("jeu", jeu)
    .order("date", { ascending: false })
    .limit(5);

  const tauxReussite = calculerTauxReussite(dernieresParties);
  const niveauAjuste = ajusterNiveau(niveauActuel, tauxReussite);

  if (niveauAjuste !== niveauActuel) {
    await supabaseClient
      .from("utilisateurs")
      .update({
        niveau_actuel: { ...(utilisateur.niveau_actuel || {}), [jeu]: niveauAjuste },
      })
      .eq("id", utilisateurId);
  }

  const parametres = CONFIGURATION_JEUX[jeu].genererParametres(niveauAjuste);

  return { niveau: niveauAjuste, parametres };
}
