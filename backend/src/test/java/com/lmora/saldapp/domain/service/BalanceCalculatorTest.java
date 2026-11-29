package com.lmora.saldapp.domain.service;

import com.lmora.saldapp.domain.model.Balance;
import com.lmora.saldapp.domain.model.Expense;
import com.lmora.saldapp.domain.model.Transaction;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

import java.math.BigDecimal;
import java.util.List;
import java.util.Map;
import java.util.Random;
import java.util.stream.Collectors;
import java.util.stream.LongStream;

import static org.assertj.core.api.Assertions.*;

@DisplayName("BalanceCalculator")
public class BalanceCalculatorTest {

    // Helpers
    private Expense expense(long payedBy, String amount) {
        return new Expense(null, 1L, payedBy, "expense", new BigDecimal(amount), null, null);
    }

    private Map<Long, BigDecimal> balancesById(List<Balance> balances) {
        return balances.stream().collect(Collectors.toMap(Balance::getIntegrantId, Balance::getBalance));
    }

    private BigDecimal sum(List<Balance> balances) {
        return balances.stream().map(Balance::getBalance).reduce(BigDecimal.ZERO, BigDecimal::add);
    }

    @Test
    @DisplayName("returns empty list when the group has no integrants")
    void returnsEmptyWithoutIntegrants() {
        assertThat(BalanceCalculator.calculate(List.of(), List.of())).isEmpty();
    }

    @Test
    @DisplayName("leaves everyone at zero when there are no expenses")
    void zeroWithoutExpenses() {
        List<Balance> balances = BalanceCalculator.calculate(List.of(1L, 2L), List.of());

        assertThat(balances).allSatisfy(b -> assertThat(b.getBalance()).isEqualByComparingTo("0"));
    }

    @Test
    @DisplayName("splits an exact total evenly and credits each payer")
    void splitsExactTotal() {
        List<Balance> balances = BalanceCalculator.calculate(
                List.of(1L, 2L, 3L), List.of(expense(1L, "90.00"), expense(2L, "30.00")));

        Map<Long, BigDecimal> byId = balancesById(balances);
        assertThat(byId.get(1L)).isEqualByComparingTo("50.00");
        assertThat(byId.get(2L)).isEqualByComparingTo("-10.00");
        assertThat(byId.get(3L)).isEqualByComparingTo("-40.00");
    }

    @Test
    @DisplayName("gives the leftover cent to the lowest id, whatever the input order")
    void leftoverCentGoesToLowestId() {
        List<Balance> balances = BalanceCalculator.calculate(
                List.of(3L, 1L, 2L), List.of(expense(3L, "100.00")));

        // 100.00 = 33.34 + 33.33 + 33.33
        Map<Long, BigDecimal> byId = balancesById(balances);
        assertThat(byId.get(1L)).isEqualByComparingTo("-33.34");
        assertThat(byId.get(2L)).isEqualByComparingTo("-33.33");
        assertThat(byId.get(3L)).isEqualByComparingTo("66.67");
        assertThat(sum(balances)).isEqualByComparingTo("0");
    }

    @Test
    @DisplayName("only charges one cent to some when the total is smaller than the group")
    void totalSmallerThanTheGroup() {
        List<Balance> balances = BalanceCalculator.calculate(
                List.of(1L, 2L, 3L), List.of(expense(3L, "0.02")));

        Map<Long, BigDecimal> byId = balancesById(balances);
        assertThat(byId.get(1L)).isEqualByComparingTo("-0.01");
        assertThat(byId.get(2L)).isEqualByComparingTo("-0.01");
        assertThat(byId.get(3L)).isEqualByComparingTo("0.02");
    }

    @Test
    @DisplayName("balances add up to zero and the settlement leaves nobody pending")
    void alwaysAddsUpToZero() {
        Random random = new Random(42);

        for (int run = 0; run < 500; run++) {
            List<Long> ids = LongStream.rangeClosed(1, 1 + random.nextInt(25)).boxed().toList();
            List<Expense> expenses = LongStream.range(0, random.nextInt(20))
                    .mapToObj(i -> expense(
                            ids.get(random.nextInt(ids.size())),
                            BigDecimal.valueOf(1 + random.nextInt(1_000_000), 2).toPlainString()))
                    .toList();

            List<Balance> balances = BalanceCalculator.calculate(ids, expenses);
            assertThat(sum(balances)).isEqualByComparingTo("0");

            // shares differ by one cent at most
            List<BigDecimal> shares = balances.stream().map(b -> b.getTotalPaid().subtract(b.getBalance())).toList();
            BigDecimal spread = shares.stream().max(BigDecimal::compareTo).orElseThrow()
                    .subtract(shares.stream().min(BigDecimal::compareTo).orElseThrow());
            assertThat(spread).isLessThanOrEqualTo(new BigDecimal("0.01"));

            // calculate() updates the balances as it settles them
            List<Transaction> transactions = SettlementCalculator.calculate(balances);
            assertThat(transactions).allSatisfy(t -> assertThat(t.getAmount()).isGreaterThan(BigDecimal.ZERO));
            assertThat(balances).allSatisfy(b -> assertThat(b.getBalance()).isEqualByComparingTo("0"));
        }
    }
}
