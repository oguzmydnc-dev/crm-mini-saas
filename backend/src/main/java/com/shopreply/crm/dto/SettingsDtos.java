package com.shopreply.crm.dto;

import jakarta.validation.constraints.NotBlank;
import java.util.UUID;

public final class SettingsDtos {
    private SettingsDtos() {
    }

    public record SettingsRequest(
            @NotBlank String businessName,
            String businessPhone,
            String instagramUsername,
            String defaultCity,
            String defaultMessageSignature) {
    }

    public record SettingsResponse(
            UUID workspaceId,
            String businessName,
            String businessPhone,
            String instagramUsername,
            String defaultCity,
            String defaultMessageSignature) {
    }
}
