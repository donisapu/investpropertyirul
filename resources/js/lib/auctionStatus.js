/*
 * How an auction's status shows to visitors. Mirrors the statuses AuctionService moves an
 * auction through; `finished` auctions stay listed as a record, marked and greyed out.
 */
const STATUSES = {
    upcoming: { label: "Akan dibuka", tone: "warn", finished: false },
    active: { label: "Berlangsung", tone: "success", finished: false },
    suspended: { label: "Ditangguhkan", tone: "warn", finished: false },
    closed: { label: "Sudah dilelang", tone: "neutral", finished: true },
    awaiting_payment: { label: "Sudah dilelang", tone: "neutral", finished: true },
    defaulted: { label: "Sudah dilelang", tone: "neutral", finished: true },
    completed: { label: "Terjual", tone: "dark", finished: true },
    no_winner: { label: "Tanpa pemenang", tone: "neutral", finished: true },
    cancelled: { label: "Dibatalkan", tone: "danger", finished: true },
};

export function auctionStatus(status) {
    return STATUSES[status] ?? { label: status ?? "-", tone: "neutral", finished: false };
}
