package com.shopreply.crm.controller;

import com.shopreply.crm.dto.CustomerDtos;
import com.shopreply.crm.security.AuthenticatedUser;
import com.shopreply.crm.service.CustomerService;
import jakarta.validation.Valid;
import java.util.List;
import java.util.UUID;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/customers")
public class CustomerController {
    private final CustomerService customerService;

    public CustomerController(CustomerService customerService) {
        this.customerService = customerService;
    }

    @GetMapping
    public List<CustomerDtos.CustomerResponse> list(
            @AuthenticationPrincipal AuthenticatedUser user,
            @RequestParam(required = false) String search,
            @RequestParam(defaultValue = "false") Boolean archived) {
        return customerService.list(user, search, archived);
    }

    @PostMapping
    public CustomerDtos.CustomerResponse create(
            @AuthenticationPrincipal AuthenticatedUser user,
            @Valid @RequestBody CustomerDtos.CustomerRequest request) {
        return customerService.create(user, request);
    }

    @GetMapping("/{id}")
    public CustomerDtos.CustomerDetailResponse get(
            @AuthenticationPrincipal AuthenticatedUser user,
            @PathVariable UUID id) {
        return customerService.get(user, id);
    }

    @PutMapping("/{id}")
    public CustomerDtos.CustomerResponse update(
            @AuthenticationPrincipal AuthenticatedUser user,
            @PathVariable UUID id,
            @Valid @RequestBody CustomerDtos.CustomerRequest request) {
        return customerService.update(user, id, request);
    }

    @DeleteMapping("/{id}")
    public CustomerDtos.CustomerResponse delete(
            @AuthenticationPrincipal AuthenticatedUser user,
            @PathVariable UUID id) {
        return customerService.archive(user, id);
    }

    @PostMapping("/{id}/archive")
    public CustomerDtos.CustomerResponse archive(
            @AuthenticationPrincipal AuthenticatedUser user,
            @PathVariable UUID id) {
        return customerService.archive(user, id);
    }
}
