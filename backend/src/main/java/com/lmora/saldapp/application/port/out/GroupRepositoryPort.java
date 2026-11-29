package com.lmora.saldapp.application.port.out;

import com.lmora.saldapp.application.model.PagedResult;
import com.lmora.saldapp.domain.model.Group;

import java.util.Optional;

public interface GroupRepositoryPort {
    Group save(Group group);
    Optional<Group> findById(Long id);
    /** Groups from newest to oldest. */
    PagedResult<Group> findPage(int page, int size);

    // Other methods like delete can be added as needed
}
