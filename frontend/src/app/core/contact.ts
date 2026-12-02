export const WHATSAPP_NUMERO = '51914959488';
export const WHATSAPP_VISIBLE = '914 959 488';
export const CORREO = 'amantix.dev@gmail.com';
export const WHATSAPP_URL = `https://wa.me/${WHATSAPP_NUMERO}`;

export function enlaceWhatsapp(texto: string): string {
  return `${WHATSAPP_URL}?text=${encodeURIComponent(texto)}`;
}
