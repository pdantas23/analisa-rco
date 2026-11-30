/** WhatsApp brasileiro: salvo só com dígitos, DDI 55 + DDD + número (celular com 9). */

export function soDigitos(v: string): string {
  return v.replace(/\D/g, "");
}

/** Máscara enquanto digita: (86) 99999-1234. Aceita colar com +55. */
export function mascararTelefone(v: string): string {
  let d = soDigitos(v);
  if (d.length > 11 && d.startsWith("55")) d = d.slice(2);
  d = d.slice(0, 11);
  if (d.length <= 2) return d.length ? `(${d}` : "";
  if (d.length <= 6) return `(${d.slice(0, 2)}) ${d.slice(2)}`;
  if (d.length <= 10) return `(${d.slice(0, 2)}) ${d.slice(2, 6)}-${d.slice(6)}`;
  return `(${d.slice(0, 2)}) ${d.slice(2, 7)}-${d.slice(7)}`;
}

/** Normaliza para 55DDDNÚMERO ou devolve null se não for um número válido. Mesma regra do banco. */
export function normalizarWhatsapp(v: string): string | null {
  let d = soDigitos(v);
  if (d.length === 10 || d.length === 11) d = "55" + d;
  if (!/^55[1-9][0-9]9?[0-9]{8}$/.test(d)) return null;
  if (d.length === 13 && d[4] !== "9") return null;
  return d;
}

/** 5586999991234 → (86) 99999-1234 */
export function formatarWhatsapp(d: string): string {
  return mascararTelefone(d.startsWith("55") ? d.slice(2) : d);
}

export function linkWhatsapp(numero: string, texto?: string): string {
  const q = texto ? `?text=${encodeURIComponent(texto)}` : "";
  return `https://wa.me/${soDigitos(numero)}${q}`;
}
