import { createClient } from '@supabase/supabase-js';

export type SupabaseUser = { id: string; email?: string; user_metadata?: Record<string, unknown>; app_metadata?: Record<string, unknown> };
export type SupabaseSession = { access_token: string; refresh_token: string; user: SupabaseUser };
const url = (import.meta.env.VITE_SUPABASE_URL || '').replace(/\/$/, '');
const anon = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY || import.meta.env.VITE_SUPABASE_ANON_KEY || '';
export const supabaseAnonKey = anon;
export const supabaseConfigured = Boolean(url && anon);
// OAuth uses Supabase's SDK so it sends the public API key and builds the provider URL correctly.
// Tokens remain handled by the existing AuthContext callback in the implicit browser flow.
export const supabaseClient = supabaseConfigured ? createClient(url, anon, {
  auth: { flowType: 'implicit', autoRefreshToken: false, persistSession: false, detectSessionInUrl: false },
}) : null;
export function saveSession(session: SupabaseSession) { localStorage.setItem('sb-access-token', session.access_token); localStorage.setItem('sb-refresh-token', session.refresh_token); }
export function clearSession() { localStorage.removeItem('sb-access-token'); localStorage.removeItem('sb-refresh-token'); }
export async function supabaseAuth<T>(path: string, body?: unknown, token?: string, method?: string): Promise<T> {
  if (!supabaseConfigured) throw new Error('Создайте проект Supabase и заполните VITE_SUPABASE_URL и VITE_SUPABASE_PUBLISHABLE_KEY.');
  const response = await fetch(`${url}/auth/v1/${path}`, { method: method || (body ? 'POST' : 'GET'), headers: { apikey: anon, 'Content-Type': 'application/json', ...(token ? { Authorization: `Bearer ${token}` } : {}) }, ...(body ? { body: JSON.stringify(body) } : {}) });
  const data = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error(data.msg || data.message || data.error_description || data.error || 'Ошибка авторизации Supabase.');
  return data as T;
}
export async function supabaseRest<T>(path: string, options: { method?: string; body?: unknown; token?: string } = {}): Promise<T> {
  if (!supabaseConfigured) throw new Error('Supabase ещё не настроен.');
  const send=(token?:string)=>fetch(`${url}/rest/v1/${path}`, { method: options.method || 'GET', headers: { apikey: anon, ...(token ? { Authorization: `Bearer ${token}` } : anon.startsWith('eyJ') ? { Authorization: `Bearer ${anon}` } : {}), 'Content-Type': 'application/json', Prefer: 'return=representation,resolution=merge-duplicates' }, ...(options.body === undefined ? {} : { body: JSON.stringify(options.body) }) });
  let token=options.token || localStorage.getItem('sb-access-token') || undefined;
  let response=await send(token);
  if(response.status===401&&!options.token&&token){const refresh=localStorage.getItem('sb-refresh-token');if(refresh){const session=await supabaseAuth<SupabaseSession>('token?grant_type=refresh_token',{refresh_token:refresh});saveSession(session);token=session.access_token;response=await send(token)}else clearSession()}
  const data = await response.json().catch(() => null);
  if (!response.ok) throw new Error(data?.message || data?.details || `Supabase DB error (${response.status})`);
  return data as T;
}
export const supabaseUrl = url;
