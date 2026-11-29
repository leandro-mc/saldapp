package com.lmora.saldapp.application.model;

import java.util.List;
import java.util.function.Function;

/**
 * One page of a longer list.
 *
 * @param page          zero-based number of this page
 * @param size          maximum number of items in a page
 * @param totalElements number of items in the whole list
 */
public record PagedResult<T>(
        List<T> content,
        int page,
        int size,
        long totalElements
) {
    public int totalPages() {
        return (int) Math.ceilDiv(totalElements, (long) size);
    }

    public <R> PagedResult<R> map(Function<T, R> mapper) {
        return new PagedResult<>(content.stream().map(mapper).toList(), page, size, totalElements);
    }
}
