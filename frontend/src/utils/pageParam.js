// Largest page number worth asking for; the API reads the page as a 32-bit integer
const MAX_PAGE = 1_000_000

/**
 * The page number of a `?page=` value, starting at 1. Anything that is not one means the first page.
 *
 * @param {string | null} value
 * @returns {number}
 */
export function parsePageParam(value) {
    if (!/^\d+$/.test(value ?? '')) return 1
    return Math.min(Math.max(Number(value), 1), MAX_PAGE)
}
