
import { supabaseClient } from "./supabase.js";

export async function signIn(email, password) {
  return await supabaseClient.auth.signInWithPassword({
    email: email.trim(),
    password
  });
}

export async function signOut() {
  return await supabaseClient.auth.signOut();
}

export async function getCurrentSession() {
  return await supabaseClient.auth.getSession();
}

export function listenToAuthChanges(callback) {
  return supabaseClient.auth.onAuthStateChange(
    (event, session) => {
      callback(event, session);
    }
  );
}
