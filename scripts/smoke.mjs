#!/usr/bin/env node
/*
 * Smoke test for a deployed site: the public pages answer, carry data, and their images load.
 *   node scripts/smoke.mjs https://stg.gainproperties.id
 * Reads the Inertia page object from each HTML response; needs no browser and no login.
 */
const base = (process.argv[2] ?? process.env.SMOKE_URL ?? "").replace(/\/$/, "");
if (!base) {
    console.error("usage: node scripts/smoke.mjs <base-url>");
    process.exit(2);
}

const failures = [];
const check = (ok, message) => {
    console.log(`${ok ? "ok  " : "FAIL"} ${message}`);
    if (!ok) failures.push(message);
};

const decode = (s) =>
    s
        .replace(/&quot;/g, '"')
        .replace(/&#039;/g, "'")
        .replace(/&lt;/g, "<")
        .replace(/&gt;/g, ">")
        .replace(/&amp;/g, "&");

async function page(path) {
    const res = await fetch(base + path, { redirect: "manual" });
    const html = await res.text();
    const match = html.match(/data-page="([^"]*)"/);
    check(res.status === 200 && match, `${path} answers 200 with an Inertia page (got ${res.status})`);

    return match ? JSON.parse(decode(match[1])) : { props: {} };
}

async function loads(url, label) {
    if (!url) return check(false, `${label}: no image URL`);
    const res = await fetch(new URL(url, base), { method: "HEAD" });
    check(res.ok, `${label} loads (${res.status})`);
}

const home = await page("/");
const slug = home.props.projects?.[0]?.slug;

const listing = (await page("/property-for-sale")).props.properties;
check(listing?.data?.length > 0, `/property-for-sale lists properties (${listing?.data?.length ?? 0} on page 1)`);
const keys = (listing?.data ?? []).map((c) => `${c.listing_category}:${c.listing_id}`);
const page2 = (await page("/property-for-sale?page=2")).props.properties?.data ?? [];
check(!page2.some((c) => keys.includes(`${c.listing_category}:${c.listing_id}`)), "page 2 repeats nothing from page 1");

const kos = (await page("/property-for-sale?type=Kos")).props.properties?.data ?? [];
check(
    kos.every((c) => c.type === "Kos"),
    `type=Kos filter returns only Kos (${kos.length})`,
);

const auctions = (await page("/auctions")).props.auctions?.data ?? [];
check(auctions.length > 0, `/auctions lists auctions (${auctions.length})`);
const first = auctions[0];
if (first) {
    await loads(first.property?.images?.[0]?.thumb_url, "first auction card image");
    check(!("followup_group_url" in first), "auction card keeps private fields out");

    const detail = (await page(`/auctions/${first.id}`)).props.auction;
    check(Array.isArray(detail?.property?.images), "auction detail has images");
    check(detail?.property && "map" in detail.property, "auction detail has a map entry");
    await loads(detail?.property?.images?.[0]?.url, "auction detail main image");
}

const sales = (await page("/property-for-sale?listing_category=sale")).props.properties?.data ?? [];
check(
    sales.every((c) => c.listing_category === "sale"),
    `listing_category=sale returns only sales (${sales.length})`,
);
const sale = sales[0];
if (sale) {
    const detail = (await page(`/property-for-sale/${sale.listing_id}`)).props.property;
    check(detail?.name === sale.name, `sale detail /property-for-sale/${sale.listing_id} matches its card`);
}

if (slug) await page(`/projects/${slug}`);
else check(false, "home page lists at least one developer project");

const login = await fetch(base + "/login");
check(login.status === 200, "/login answers 200");

console.log(failures.length ? `\n${failures.length} check(s) failed` : "\nall checks passed");
process.exit(failures.length ? 1 : 0);
