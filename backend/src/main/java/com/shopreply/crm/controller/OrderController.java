package com.shopreply.crm.controller;

import com.shopreply.crm.dto.OrderDtos;
import com.shopreply.crm.entity.OrderStatus;
import com.shopreply.crm.entity.PaymentStatus;
import com.shopreply.crm.security.AuthenticatedUser;
import com.shopreply.crm.service.OrderService;
import jakarta.validation.Valid;
import java.util.List;
import java.util.UUID;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/orders")
public class OrderController {
    private final OrderService orderService;

    public OrderController(OrderService orderService) {
        this.orderService = orderService;
    }

    @GetMapping
    public List<OrderDtos.OrderResponse> list(
            @AuthenticationPrincipal AuthenticatedUser user,
            @RequestParam(required = false) String search,
            @RequestParam(required = false) OrderStatus status,
            @RequestParam(required = false) PaymentStatus paymentStatus,
            @RequestParam(defaultValue = "false") Boolean archived) {
        return orderService.list(user, search, status, paymentStatus, archived);
    }

    @PostMapping
    public OrderDtos.OrderResponse create(
            @AuthenticationPrincipal AuthenticatedUser user,
            @Valid @RequestBody OrderDtos.OrderRequest request) {
        return orderService.create(user, request);
    }

    @GetMapping("/{id}")
    public OrderDtos.OrderResponse get(
            @AuthenticationPrincipal AuthenticatedUser user,
            @PathVariable UUID id) {
        return orderService.get(user, id);
    }

    @PutMapping("/{id}")
    public OrderDtos.OrderResponse update(
            @AuthenticationPrincipal AuthenticatedUser user,
            @PathVariable UUID id,
            @Valid @RequestBody OrderDtos.OrderRequest request) {
        return orderService.update(user, id, request);
    }

    @DeleteMapping("/{id}")
    public OrderDtos.OrderResponse delete(
            @AuthenticationPrincipal AuthenticatedUser user,
            @PathVariable UUID id) {
        return orderService.archive(user, id);
    }

    @PostMapping("/{id}/archive")
    public OrderDtos.OrderResponse archive(
            @AuthenticationPrincipal AuthenticatedUser user,
            @PathVariable UUID id) {
        return orderService.archive(user, id);
    }

    @PatchMapping("/{id}/status")
    public OrderDtos.OrderResponse updateStatus(
            @AuthenticationPrincipal AuthenticatedUser user,
            @PathVariable UUID id,
            @Valid @RequestBody OrderDtos.StatusUpdateRequest request) {
        return orderService.updateStatus(user, id, request);
    }

    @PatchMapping("/{id}/payment-status")
    public OrderDtos.OrderResponse updatePaymentStatus(
            @AuthenticationPrincipal AuthenticatedUser user,
            @PathVariable UUID id,
            @Valid @RequestBody OrderDtos.PaymentStatusUpdateRequest request) {
        return orderService.updatePaymentStatus(user, id, request);
    }
}
