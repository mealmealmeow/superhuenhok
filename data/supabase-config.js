/**
 * 《超級勸學》多人連線：Supabase 共用設定
 * -------------------------------------------------------------
 * 老師機與全部學生 iPad 自動共用同一個 Supabase Realtime Broadcast 頻道，
 * 掃 QR Code 即可跨裝置連線，不會建立或讀寫任何資料表。
 */
window.SUPABASE_CONFIG = {
  url: 'https://ozrgzoreypbnbnrjbhlo.supabase.co',
  anonKey: 'sb_publishable_U230h2I5stCVUtqX3ifRPw_HFyaTNl9'
};
