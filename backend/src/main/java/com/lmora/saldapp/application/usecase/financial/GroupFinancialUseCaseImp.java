package com.lmora.saldapp.application.usecase.financial;

import com.lmora.saldapp.application.port.in.GroupFinancialUseCase;
import com.lmora.saldapp.application.port.out.ExpenseRepositoryPort;
import com.lmora.saldapp.application.port.out.GroupRepositoryPort;
import com.lmora.saldapp.application.port.out.IntegrantRepositoryPort;
import com.lmora.saldapp.application.usecase.financial.model.BalanceDetailsResult;
import com.lmora.saldapp.application.usecase.financial.model.TransactionDetailsResult;
import com.lmora.saldapp.domain.exception.IntegrantDontBelongToGroupException;
import com.lmora.saldapp.domain.exception.ResourceNotFoundException;
import com.lmora.saldapp.domain.model.*;
import com.lmora.saldapp.domain.service.BalanceCalculator;
import com.lmora.saldapp.domain.service.SettlementCalculator;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.*;
import java.util.stream.Collectors;

@Service
@Transactional(readOnly = true)
@RequiredArgsConstructor
public class GroupFinancialUseCaseImp implements GroupFinancialUseCase {

    private final ExpenseRepositoryPort expenseRepository;
    private final GroupRepositoryPort groupRepository;
    private final IntegrantRepositoryPort integrantRepository;

    @Override
    public List<BalanceDetailsResult> getGroupBalances(Long groupId) {
        // Verify that the group exists
        Group existingGroup = groupRepository.findById(groupId)
                .orElseThrow(() -> new ResourceNotFoundException("Group", groupId));

        List<Balance> balances = calculateGroupBalances(existingGroup.getId());

        List<Integrant> integrants = integrantRepository.findAllByGroup(existingGroup.getId());

        List<BalanceDetailsResult> balanceDetailsResults = new ArrayList<>();
        for (Balance balance : balances) {
            Integrant integrant = integrants.stream()
                    .filter(i -> Objects.equals(i.getId(), balance.getIntegrantId()))
                    .findFirst()
                    .orElseThrow(() -> new ResourceNotFoundException("Integrant", balance.getIntegrantId()));
            balanceDetailsResults.add(new BalanceDetailsResult(balance, integrant.getName()));
        }
        return balanceDetailsResults;
    }

    @Override
    public BalanceDetailsResult getIntegrantBalance(Long groupId, Long integrantId) {
        // Verify that the group exists
        Group existingGroup = groupRepository.findById(groupId)
                .orElseThrow(() -> new ResourceNotFoundException("Group", groupId));

        // Verify that the integrant exists and belongs to the group
        Integrant existingIntegrant = findAndValidateIntegrant(existingGroup.getId(), integrantId);

        Balance integrantBalance = calculateIntegrantBalance(existingGroup.getId(), existingIntegrant.getId());

        return new BalanceDetailsResult(integrantBalance, existingIntegrant.getName());
    }

    @Override
    public List<TransactionDetailsResult> getGroupTransactions(Long groupId) {
        // Verify that the group exists
        Group existingGroup = groupRepository.findById(groupId)
                .orElseThrow(() -> new ResourceNotFoundException("Group", groupId));

        List<Transaction> transactions = SettlementCalculator.calculate(calculateGroupBalances(existingGroup.getId()));

        Map<Long, String> integrantNames = integrantRepository.findAllByGroup(existingGroup.getId()).stream()
                .collect(Collectors.toMap(Integrant::getId, Integrant::getName));

        return transactions.stream()
                .map(transaction -> new TransactionDetailsResult(
                        transaction,
                        integrantNames.getOrDefault(transaction.getFromIntegrantId(), "Unknown"),
                        integrantNames.getOrDefault(transaction.getToIntegrantId(), "Unknown")
                ))
                .toList();
    }

    private List<Balance> calculateGroupBalances(Long groupId) {

        List<Long> integrantsIds = integrantRepository.findAllByGroup(groupId)
                .stream()
                .map(Integrant::getId)
                .toList();

        return BalanceCalculator.calculate(integrantsIds, expenseRepository.findAllByGroup(groupId));
    }

    // Taken from the group calculation: who pays the leftover cents depends on every integrant
    private Balance calculateIntegrantBalance(Long groupId, Long integrantId) {
        return calculateGroupBalances(groupId).stream()
                .filter(balance -> Objects.equals(balance.getIntegrantId(), integrantId))
                .findFirst()
                .orElseThrow(() -> new ResourceNotFoundException("Integrant", integrantId));
    }

    private Integrant findAndValidateIntegrant(Long groupId, Long integrantId) {
        Integrant existingIntegrant = integrantRepository.findById(integrantId)
                .orElseThrow(() -> new ResourceNotFoundException("Integrant", integrantId));

        // Verify that the integrant belongs to the group
        if (!Objects.equals(existingIntegrant.getGroupId(), groupId)) {
            throw new IntegrantDontBelongToGroupException(existingIntegrant.getId(), groupId);
        }
        return existingIntegrant;
    }
}
