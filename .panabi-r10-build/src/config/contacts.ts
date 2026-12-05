export const contacts = [
  { name: 'Luis Alejandro', phone: '573156782778' },
] as const;

export function whatsappUrl(lang: 'en' | 'es', contact = contacts[0]) {
  const message = lang === 'es'
    ? 'Hola Luis Alejandro, quisiera conocer más sobre el concepto NUBARIA at PANABI y solicitar el dossier.'
    : 'Hello Luis Alejandro, I would like to learn more about the NUBARIA at PANABI concept and request the dossier.';
  return `https://wa.me/${contact.phone}?text=${encodeURIComponent(message)}`;
}
