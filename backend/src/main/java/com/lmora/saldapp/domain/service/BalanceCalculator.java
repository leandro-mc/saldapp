package com.lmora.saldapp.domain.service;

import com.lmora.saldapp.domain.model.Balance;
import com.lmora.saldapp.domain.model.Expense;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.util.*;

/**
 * Splits the expenses of a group evenly among its integrants.
 * <p>
 * Money is not infinitely divisible: 100.00 among 3 is 33.33 each, with one cent left over.
 * The leftover cents are given out one each, starting with the lowest integrant id (the one added
 * first), so shares differ by one cent at most and the balances always add up to exactly zero.
 */
public class BalanceCalculator {

    private static final int SCALE = 2;
    private static final BigDecimal ONE_CENT = new BigDecimal("0.01");

    /**
     * @param integrantIds every integrant of the group
     * @param expenses     every expense of the group, each paid by one of those integrants, with at most 2 decimals
     * @return one balance per integrant
     */
    public static List<Balance> calculate(List<Long> integrantIds, List<Expense> expenses) {
        if (integrantIds == null) throw new IllegalArgumentException("integrantIds can't be null");
        if (expenses == null) throw new IllegalArgumentException("expenses can't be null");

        if (integrantIds.isEmpty()) {
            return new ArrayList<>();
        }

        BigDecimal totalExpenses = expenses.stream()
                .map(Expense::getAmount)
                .reduce(BigDecimal.ZERO, BigDecimal::add);

        Map<Long, BigDecimal> shares = splitEvenly(totalExpenses, integrantIds);

        // Everyone starts debt,then we add the expenses they paid and sum total paid by each integrant to calculate the balance
        Map<Long, BigDecimal> groupBalances = new HashMap<>();
        Map<Long, BigDecimal> totalPaidByIntegrant = new HashMap<>();
        for (Long id : integrantIds) {
            groupBalances.put(id, shares.get(id).negate());
            totalPaidByIntegrant.put(id, BigDecimal.ZERO);
        }

        // Add the expenses paid by each integrant to their balance
        for (Expense expense : expenses) {
            groupBalances.merge(expense.getPayedBy(), expense.getAmount(), BigDecimal::add);
            totalPaidByIntegrant.merge(expense.getPayedBy(), expense.getAmount(), BigDecimal::add);
        }

        return groupBalances.entrySet().stream()
                .map(entry -> new Balance(
                        entry.getKey(),
                        totalPaidByIntegrant.get(entry.getKey()),
                        entry.getValue()))
                .toList();
    }

    /** What each integrant owes. The shares add up to exactly the total. */
    private static Map<Long, BigDecimal> splitEvenly(BigDecimal total, List<Long> integrantIds) {
        BigDecimal count = BigDecimal.valueOf(integrantIds.size());
        BigDecimal baseShare = total.divide(count, SCALE, RoundingMode.DOWN);
        int leftoverCents = total.subtract(baseShare.multiply(count))
                .movePointRight(SCALE)
                .intValueExact(); // always lower than the number of integrants

        List<Long> sortedIds = integrantIds.stream().sorted().toList();

        Map<Long, BigDecimal> shares = new HashMap<>();
        for (int i = 0; i < sortedIds.size(); i++) {
            BigDecimal share = i < leftoverCents ? baseShare.add(ONE_CENT) : baseShare;
            shares.put(sortedIds.get(i), share);
        }
        return shares;
    }
}
