package com.shopreply.crm.controller;

import com.shopreply.crm.dto.SettingsDtos;
import com.shopreply.crm.security.AuthenticatedUser;
import com.shopreply.crm.service.SettingsService;
import jakarta.validation.Valid;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/settings")
public class SettingsController {
    private final SettingsService settingsService;

    public SettingsController(SettingsService settingsService) {
        this.settingsService = settingsService;
    }

    @GetMapping
    public SettingsDtos.SettingsResponse get(@AuthenticationPrincipal AuthenticatedUser user) {
        return settingsService.get(user);
    }

    @PutMapping
    public SettingsDtos.SettingsResponse update(
            @AuthenticationPrincipal AuthenticatedUser user,
            @Valid @RequestBody SettingsDtos.SettingsRequest request) {
        return settingsService.update(user, request);
    }
}
