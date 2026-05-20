package com.shopreply.crm.dto;

import com.shopreply.crm.entity.TemplateCategory;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import java.time.Instant;
import java.util.UUID;

public final class TemplateDtos {
    private TemplateDtos() {
    }

    public record TemplateRequest(
            @NotBlank String name,
            @NotNull TemplateCategory category,
            @NotBlank String body) {
    }

    public record TemplateRenderRequest(UUID customerId, UUID orderId) {
    }

    public record TemplateResponse(
            UUID id,
            UUID workspaceId,
            String name,
            TemplateCategory category,
            String body,
            Instant createdAt,
            Instant updatedAt) {
    }

    public record TemplateRenderResponse(String renderedMessage, String whatsappUrl) {
    }
}
