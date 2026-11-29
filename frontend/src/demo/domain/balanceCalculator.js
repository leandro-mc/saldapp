import { hashMapOrder, longHashCode } from './javaCollections.js'

/**
 * @typedef {import('./settlementCalculator.js').Balance} Balance
 */

/**
 * @typedef {Object} PaidExpense
 * @property {number} payedBy  Integrant id
 * @property {number} amount   Cents
 */

/**
 * What each integrant owes: the group total split evenly. The leftover cents are given out one each,
 * starting with the lowest id, so shares differ by one cent at most and add up to exactly the total.
 *
 * @param {number[]} integrantIds
 * @param {PaidExpense[]} expenses  Every expense of the group
 * @returns {Map<number, number>}  Share in cents by integrant id
 */
function splitEvenly(integrantIds, expenses) {
    const total = expenses.reduce((sum, expense) => sum + expense.amount, 0)
    const leftoverCents = total % integrantIds.length
    const baseShare = (total - leftoverCents) / integrantIds.length

    const sortedIds = [...integrantIds].sort((a, b) => a - b)
    return new Map(sortedIds.map((id, index) => [id, index < leftoverCents ? baseShare + 1 : baseShare]))
}

/**
 * Port of backend BalanceCalculator.java.
 *
 * The list comes out in the iteration order of the backend's HashMap, not sorted by id
 * (e.g. ids 15, 16, 17 are listed as 16, 17, 15), and the settlement tie-breaking depends on it.
 *
 * @param {number[]} integrantIds  Ids of the group's integrants, in the order the backend reads them
 * @param {PaidExpense[]} expenses  Every expense of the group
 * @returns {Balance[]}
 */
export function calculateGroupBalances(integrantIds, expenses) {
    if (integrantIds.length === 0) return []

    const shares = splitEvenly(integrantIds, expenses)

    // Everyone starts owing their share; each expense then credits its payer.
    // `0 - share` instead of `-share`: JSON would turn -0 into 0, but Intl.NumberFormat shows "-0.00".
    const balances = new Map(integrantIds.map(id => [id, 0 - shares.get(id)]))
    const totalPaid = new Map(integrantIds.map(id => [id, 0]))

    for (const { payedBy, amount } of expenses) {
        balances.set(payedBy, (balances.get(payedBy) ?? 0) + amount)
        totalPaid.set(payedBy, (totalPaid.get(payedBy) ?? 0) + amount)
    }

    return hashMapOrder([...balances.keys()], longHashCode).map(integrantId => ({
        integrantId,
        totalPaid: totalPaid.get(integrantId),
        balance: balances.get(integrantId),
    }))
}

/**
 * One integrant's entry of the group balances: who pays the leftover cents depends on every integrant.
 *
 * @param {number} integrantId
 * @param {number[]} integrantIds  Ids of the group's integrants
 * @param {PaidExpense[]} expenses  Every expense of the group
 * @returns {Balance}
 */
export function calculateIntegrantBalance(integrantId, integrantIds, expenses) {
    return calculateGroupBalances(integrantIds, expenses).find(balance => balance.integrantId === integrantId)
}
