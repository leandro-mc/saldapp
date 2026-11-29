package com.lmora.saldapp.adapter.in.web.dto.group;

import java.util.List;

public record GroupPageResponse(
        List<GroupResponse> content,
        int page,           // zero-based
        int size,
        long totalElements,
        int totalPages
) {
}
