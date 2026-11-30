/**
 * Listing price against market value. Market value is optional in admin, so without it there
 * is nothing to compare and the result is null.
 *
 * @returns {{ percent: number, below: boolean, barWidth: number } | null}
 */
export function comparePrice(price, marketValue) {
    const market = Number(marketValue);
    if (!(market > 0)) return null;

    const percent = ((Number(price) - market) / market) * 100;

    return {
        percent,
        below: percent < 0,
        barWidth: Math.min(100, Math.abs(percent)),
    };
}
