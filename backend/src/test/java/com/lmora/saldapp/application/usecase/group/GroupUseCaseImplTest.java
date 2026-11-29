package com.lmora.saldapp.application.usecase.group;

import com.lmora.saldapp.application.model.PagedResult;
import com.lmora.saldapp.application.port.out.ExpenseRepositoryPort;
import com.lmora.saldapp.application.port.out.GroupRepositoryPort;
import com.lmora.saldapp.application.port.out.IntegrantRepositoryPort;
import com.lmora.saldapp.application.usecase.group.model.GroupDetailsResult;
import com.lmora.saldapp.domain.model.Group;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.junit.jupiter.params.ParameterizedTest;
import org.junit.jupiter.params.provider.CsvSource;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.math.BigDecimal;
import java.util.List;

import static org.assertj.core.api.Assertions.assertThat;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
@DisplayName("GroupUseCaseImpl.findPage")
class GroupUseCaseImplTest {

    @Mock
    private GroupRepositoryPort groupRepository;
    @Mock
    private IntegrantRepositoryPort integrantRepository;
    @Mock
    private ExpenseRepositoryPort expenseRepository;

    @InjectMocks
    private GroupUseCaseImpl useCase;

    @Test
    @DisplayName("asks for 10 groups and adds each one's integrant count and total")
    void returnsAPageWithDetails() {
        Group group = new Group(7L, "Paseo", null, "$", null, null, null);
        when(groupRepository.findPage(1, 10)).thenReturn(new PagedResult<>(List.of(group), 1, 10, 11));
        when(integrantRepository.countByGroupId(7L)).thenReturn(3);
        when(expenseRepository.sumAmountByGroupId(7L)).thenReturn(new BigDecimal("45.50"));

        PagedResult<GroupDetailsResult> result = useCase.findPage(1);

        assertThat(result.content()).containsExactly(new GroupDetailsResult(group, 3, new BigDecimal("45.50")));
        assertThat(result.page()).isEqualTo(1);
        assertThat(result.totalElements()).isEqualTo(11);
        assertThat(result.totalPages()).isEqualTo(2);
    }

    @ParameterizedTest(name = "page {0} is read as page {1}")
    @CsvSource({"-1, 0", "-2147483648, 0", "2147483647, 214748364"})
    void keepsThePageInRange(int requested, int used) {
        when(groupRepository.findPage(used, 10)).thenReturn(new PagedResult<>(List.of(), used, 10, 0));

        useCase.findPage(requested);

        verify(groupRepository).findPage(used, 10);
    }

    @ParameterizedTest(name = "{0} groups make {1} pages")
    @CsvSource({"0, 0", "1, 1", "10, 1", "11, 2", "20, 2", "21, 3"})
    void countsPages(long total, int pages) {
        assertThat(new PagedResult<>(List.of(), 0, 10, total).totalPages()).isEqualTo(pages);
    }
}
