package com.shopreply.crm.service;

import com.shopreply.crm.dto.SettingsDtos;
import com.shopreply.crm.entity.Workspace;
import com.shopreply.crm.exception.AppException;
import com.shopreply.crm.repository.WorkspaceRepository;
import com.shopreply.crm.security.AuthenticatedUser;
import com.shopreply.crm.util.PhoneNumberUtil;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class SettingsService {
    private final WorkspaceRepository workspaceRepository;

    public SettingsService(WorkspaceRepository workspaceRepository) {
        this.workspaceRepository = workspaceRepository;
    }

    @Transactional(readOnly = true)
    public SettingsDtos.SettingsResponse get(AuthenticatedUser user) {
        return toResponse(findWorkspace(user));
    }

    @Transactional
    public SettingsDtos.SettingsResponse update(AuthenticatedUser user, SettingsDtos.SettingsRequest request) {
        Workspace workspace = findWorkspace(user);
        workspace.setBusinessName(request.businessName().trim());
        workspace.setBusinessPhone(PhoneNumberUtil.normalizeTurkishPhone(request.businessPhone()));
        workspace.setInstagramUsername(blankToNull(request.instagramUsername()));
        workspace.setDefaultCity(blankToNull(request.defaultCity()));
        workspace.setDefaultMessageSignature(blankToNull(request.defaultMessageSignature()));
        return toResponse(workspace);
    }

    private Workspace findWorkspace(AuthenticatedUser user) {
        return workspaceRepository.findById(user.workspaceId())
                .orElseThrow(() -> AppException.notFound("Çalışma alanı bulunamadı", "WORKSPACE_NOT_FOUND"));
    }

    private SettingsDtos.SettingsResponse toResponse(Workspace workspace) {
        return new SettingsDtos.SettingsResponse(
                workspace.getId(),
                workspace.getBusinessName(),
                workspace.getBusinessPhone(),
                workspace.getInstagramUsername(),
                workspace.getDefaultCity(),
                workspace.getDefaultMessageSignature());
    }

    private String blankToNull(String value) {
        return value == null || value.isBlank() ? null : value.trim();
    }
}
