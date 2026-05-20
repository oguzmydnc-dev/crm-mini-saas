package com.shopreply.crm.dto;

import com.shopreply.crm.entity.DeliveryMethod;
import com.shopreply.crm.entity.OrderStatus;
import com.shopreply.crm.entity.PaymentStatus;
import jakarta.validation.Valid;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import java.math.BigDecimal;
import java.time.Instant;
import java.util.UUID;

public final class OrderDtos {
    private OrderDtos() {
    }

    public record OrderRequest(
            UUID customerId,
            @Valid CustomerDtos.CustomerRequest inlineCustomer,
            @NotBlank String title,
            String description,
            BigDecimal totalAmount,
            String currency,
            OrderStatus status,
            PaymentStatus paymentStatus,
            String paymentNote,
            DeliveryMethod deliveryMethod,
            String deliveryAddress,
            String deliveryNote,
            String internalNote) {
    }

    public record StatusUpdateRequest(@NotNull OrderStatus status) {
    }

    public record PaymentStatusUpdateRequest(
            @NotNull PaymentStatus paymentStatus,
            String paymentNote) {
    }

    public record OrderResponse(
            UUID id,
            UUID workspaceId,
            UUID customerId,
            CustomerDtos.CustomerSummary customer,
            String orderCode,
            String title,
            String description,
            BigDecimal totalAmount,
            String currency,
            OrderStatus status,
            PaymentStatus paymentStatus,
            String paymentNote,
            DeliveryMethod deliveryMethod,
            String deliveryAddress,
            String deliveryNote,
            String internalNote,
            Instant createdAt,
            Instant updatedAt,
            Instant archivedAt) {
    }
}
