/* المفتاح العام فقط. ممنوع وضع sb_secret_ في أي ملف بالموقع */
const SB_URL = "https://qfpuryuyktsgtcotbzyr.supabase.co", SB_KEY = "sb_publishable_Co6zuCNh4MtM5-fBeonWOg_MxRhpOwi";
async function sbRpc(fn, args) {
  const r = await fetch(`${SB_URL}/rest/v1/rpc/${fn}`, { method: "POST", headers: { apikey: SB_KEY, "Content-Type": "application/json" }, body: JSON.stringify(args) });
  const data = await r.json().catch(() => null);
  if (!r.ok) throw new Error(data && data.message || "NETWORK");
  return data;
}
