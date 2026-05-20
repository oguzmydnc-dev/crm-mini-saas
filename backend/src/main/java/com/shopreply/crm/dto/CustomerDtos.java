package com.shopreply.crm.dto;

import jakarta.validation.constraints.NotBlank;
import java.time.Instant;
import java.util.List;
import java.util.UUID;

public final class CustomerDtos {
    private CustomerDtos() {
    }

    public record CustomerRequest(
            @NotBlank String fullName,
            String phoneNumber,
            String instagramUsername,
            String address,
            String city,
            String district,
            String notes) {
    }

    public record CustomerSummary(
            UUID id,
            String fullName,
            String phoneNumber,
            String instagramUsername) {
    }

    public record CustomerResponse(
            UUID id,
            UUID workspaceId,
            String fullName,
            String phoneNumber,
            String instagramUsername,
            String address,
            String city,
            String district,
            String notes,
            Instant createdAt,
            Instant updatedAt,
            Instant archivedAt) {
    }

    public record CustomerDetailResponse(
            CustomerResponse customer,
            List<OrderDtos.OrderResponse> orders,
            String whatsappUrl) {
    }
}
