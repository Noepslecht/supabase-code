
import { supabase, SESSIE } from "./lib/supabase";

export async function testSupabase() {
  console.log("Supabase verbinding testen...");

  // Test 1: bestaande Unity-statistieken ophalen
  const { data: stats, error: statsError } = await supabase
    .from("stats")
    .select("*")
    .eq("sessie", SESSIE)
    .maybeSingle();

  if (statsError) {
    console.error("Fout bij stats:", statsError);
    return;
  }

  console.log("Stats succesvol opgehaald:", stats);

  // Test 2: bestaande acties ophalen
  const { data: acties, error: actiesError } = await supabase
    .from("acties")
    .select("id, sessie, soort, status, melding, created_at")
    .eq("sessie", SESSIE)
    .order("created_at", { ascending: false })
    .limit(10);

  if (actiesError) {
    console.error("Fout bij acties:", actiesError);
    return;
  }

  console.log("Acties succesvol opgehaald:", acties);

  console.log("Supabase verbinding werkt!");
}
