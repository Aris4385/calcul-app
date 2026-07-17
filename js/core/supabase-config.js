/* ==========================================================
   Configuration Supabase
   ----------------------------------------------------------
   Remplace les deux valeurs ci-dessous par celles de ton
   projet Supabase (Project Settings > API) :
   - SUPABASE_URL   : l'URL du projet
   - SUPABASE_CLE   : la clé publique "anon"
   ========================================================== */

const SUPABASE_URL = "https://umotyvuwowdjhmyafyvk.supabase.co";
const SUPABASE_CLE = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InVtb3R5dnV3b3dkamhteWFmeXZrIiwicm9sZSI6ImFub24iLCJpYXQiOjE3ODQyNzg3NjAsImV4cCI6MjA5OTg1NDc2MH0.F28T50Z87OI5gKoqyZ03XDjrxrlt6db0ps9x7sipNuY";

// Le script Supabase (CDN) doit être chargé avant ce fichier
// dans le HTML : <script src="https://unpkg.com/@supabase/supabase-js@2"></script>
const supabaseClient = window.supabase.createClient(SUPABASE_URL, SUPABASE_CLE);
