/* Logo and name from Website Settings, shared by the site header and the auth screens. */
export function logoUrl(settings) {
    const logo = settings?.logo;
    if (!logo) return null;
    return logo.startsWith("http") || logo.startsWith("/") ? logo : `/storage/${logo}`;
}

export function siteName(settings) {
    return settings?.site_name || "Gain Properties";
}
