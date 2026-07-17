/* ==========================================================
   Authentification — nom + PIN à 4 chiffres
   ----------------------------------------------------------
   Pas de mot de passe complexe ni d'email : on hache le PIN
   côté client (SHA-256) avant de l'envoyer à Supabase.
   ========================================================== */

async function hacherPin(pin) {
  const donnees = new TextEncoder().encode(pin);
  const hachage = await crypto.subtle.digest("SHA-256", donnees);
  return Array.from(new Uint8Array(hachage))
    .map((octet) => octet.toString(16).padStart(2, "0"))
    .join("");
}

/**
 * Crée un nouveau compte utilisateur.
 * Retourne { succes: true, utilisateur } ou { succes: false, message }
 */
async function inscrire(nom, pin) {
  const nomPropre = nom.trim();

  if (nomPropre.length < 2) {
    return { succes: false, message: "Le nom doit contenir au moins 2 lettres." };
  }
  if (pin.length !== 4) {
    return { succes: false, message: "Le code doit contenir 4 chiffres." };
  }

  const { data: existant } = await supabaseClient
    .from("utilisateurs")
    .select("id")
    .ilike("nom", nomPropre)
    .maybeSingle();

  if (existant) {
    return { succes: false, message: "Ce nom est déjà utilisé. Choisis-en un autre." };
  }

  const pinHache = await hacherPin(pin);

  const { data, error } = await supabaseClient
    .from("utilisateurs")
    .insert({ nom: nomPropre, pin_hash: pinHache, niveau_actuel: {} })
    .select()
    .single();

  if (error) {
    return { succes: false, message: "Impossible de créer le compte. Réessaie." };
  }

  enregistrerSession(data);
  return { succes: true, utilisateur: data };
}

/**
 * Vérifie le nom + PIN et connecte l'utilisateur.
 * Retourne { succes: true, utilisateur } ou { succes: false, message }
 */
async function connecter(nom, pin) {
  const nomPropre = nom.trim();

  const { data: utilisateur, error } = await supabaseClient
    .from("utilisateurs")
    .select("*")
    .ilike("nom", nomPropre)
    .maybeSingle();

  if (error || !utilisateur) {
    return { succes: false, message: "Nom inconnu. Vérifie l'orthographe ou crée un compte." };
  }

  const pinHache = await hacherPin(pin);

  if (pinHache !== utilisateur.pin_hash) {
    return { succes: false, message: "Code incorrect. Réessaie." };
  }

  enregistrerSession(utilisateur);
  return { succes: true, utilisateur };
}

function enregistrerSession(utilisateur) {
  localStorage.setItem("calculus_utilisateur_id", utilisateur.id);
  localStorage.setItem("calculus_utilisateur_nom", utilisateur.nom);
}

function utilisateurConnecte() {
  const id = localStorage.getItem("calculus_utilisateur_id");
  const nom = localStorage.getItem("calculus_utilisateur_nom");
  return id ? { id, nom } : null;
}

function deconnecter() {
  localStorage.removeItem("calculus_utilisateur_id");
  localStorage.removeItem("calculus_utilisateur_nom");
}
