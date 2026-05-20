package com.shopreply.crm.controller;

import com.shopreply.crm.dto.TemplateDtos;
import com.shopreply.crm.security.AuthenticatedUser;
import com.shopreply.crm.service.TemplateService;
import jakarta.validation.Valid;
import java.util.List;
import java.util.UUID;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/templates")
public class TemplateController {
    private final TemplateService templateService;

    public TemplateController(TemplateService templateService) {
        this.templateService = templateService;
    }

    @GetMapping
    public List<TemplateDtos.TemplateResponse> list(@AuthenticationPrincipal AuthenticatedUser user) {
        return templateService.list(user);
    }

    @PostMapping
    public TemplateDtos.TemplateResponse create(
            @AuthenticationPrincipal AuthenticatedUser user,
            @Valid @RequestBody TemplateDtos.TemplateRequest request) {
        return templateService.create(user, request);
    }

    @GetMapping("/{id}")
    public TemplateDtos.TemplateResponse get(
            @AuthenticationPrincipal AuthenticatedUser user,
            @PathVariable UUID id) {
        return templateService.get(user, id);
    }

    @PutMapping("/{id}")
    public TemplateDtos.TemplateResponse update(
            @AuthenticationPrincipal AuthenticatedUser user,
            @PathVariable UUID id,
            @Valid @RequestBody TemplateDtos.TemplateRequest request) {
        return templateService.update(user, id, request);
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> delete(
            @AuthenticationPrincipal AuthenticatedUser user,
            @PathVariable UUID id) {
        templateService.delete(user, id);
        return ResponseEntity.noContent().build();
    }

    @PostMapping("/{id}/render")
    public TemplateDtos.TemplateRenderResponse render(
            @AuthenticationPrincipal AuthenticatedUser user,
            @PathVariable UUID id,
            @RequestBody TemplateDtos.TemplateRenderRequest request) {
        return templateService.render(user, id, request);
    }
}
