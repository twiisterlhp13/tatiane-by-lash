/* Conexão com o Supabase.
 *
 * Vazio  = modo demonstração: os dados ficam só neste navegador.
 * Com os dois valores = banco de verdade, com login no painel.
 *
 * Onde achar: painel do Supabase > Settings > API Keys (e Data API para a URL).
 * Use SEMPRE a chave pública (anon ou publishable). Nunca coloque aqui a
 * service_role ou uma chave secreta: este arquivo é visível para qualquer um.
 */
window.APP_CONFIG = {
  SUPABASE_URL: 'https://jduffqwiuxcqpumqmoed.supabase.co',
  SUPABASE_ANON_KEY: 'sb_publishable_2WJM-rTMdbALeyjLdKjvdg_D4YuxTmA'
};
