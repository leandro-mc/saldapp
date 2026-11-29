package com.lmora.saldapp.domain.model;

import java.math.BigDecimal;

// Plain-Java stand-in for the Lombok-generated backend class, with only what BalanceCalculator.java reads.
public class Expense {
    private final Long payedBy;
    private final BigDecimal amount;

    public Expense(Long payedBy, BigDecimal amount) {
        this.payedBy = payedBy;
        this.amount = amount;
    }

    public Long getPayedBy() { return payedBy; }
    public BigDecimal getAmount() { return amount; }
}
