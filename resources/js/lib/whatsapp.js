/** wa.me link for the site's public WhatsApp button, or null when it is switched off. */
export function publicWhatsappUrl(settings) {
    if (settings?.wa_public_button === false || !settings?.whatsapp) return null;

    return `https://wa.me/${String(settings.whatsapp).replace(/\D/g, "")}`;
}
