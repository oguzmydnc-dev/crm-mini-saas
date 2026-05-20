package com.shopreply.crm.service;

import com.shopreply.crm.dto.OrderDtos;
import com.shopreply.crm.entity.Customer;
import com.shopreply.crm.entity.CustomerOrder;
import com.shopreply.crm.entity.DeliveryMethod;
import com.shopreply.crm.entity.OrderStatus;
import com.shopreply.crm.entity.PaymentStatus;
import com.shopreply.crm.entity.Workspace;
import com.shopreply.crm.exception.AppException;
import com.shopreply.crm.repository.OrderRepository;
import com.shopreply.crm.repository.WorkspaceRepository;
import com.shopreply.crm.security.AuthenticatedUser;
import java.util.List;
import java.util.UUID;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class OrderService {
    private final OrderRepository orderRepository;
    private final WorkspaceRepository workspaceRepository;
    private final CustomerService customerService;
    private final MapperService mapperService;

    public OrderService(
            OrderRepository orderRepository,
            WorkspaceRepository workspaceRepository,
            CustomerService customerService,
            MapperService mapperService) {
        this.orderRepository = orderRepository;
        this.workspaceRepository = workspaceRepository;
        this.customerService = customerService;
        this.mapperService = mapperService;
    }

    @Transactional(readOnly = true)
    public List<OrderDtos.OrderResponse> list(
            AuthenticatedUser user,
            String search,
            OrderStatus status,
            PaymentStatus paymentStatus,
            Boolean archived) {
        return orderRepository.search(user.workspaceId(), normalizeSearch(search), status, paymentStatus, archived)
                .stream()
                .map(mapperService::toOrderResponse)
                .toList();
    }

    @Transactional(readOnly = true)
    public OrderDtos.OrderResponse get(AuthenticatedUser user, UUID id) {
        return mapperService.toOrderResponse(findOwnedOrder(user.workspaceId(), id));
    }

    @Transactional
    public OrderDtos.OrderResponse create(AuthenticatedUser user, OrderDtos.OrderRequest request) {
        Workspace workspace = workspaceRepository.findById(user.workspaceId())
                .orElseThrow(() -> AppException.notFound("Çalışma alanı bulunamadı", "WORKSPACE_NOT_FOUND"));
        Customer customer = resolveCustomer(user, workspace, request);
        CustomerOrder order = new CustomerOrder(workspace, customer, generateOrderCode(workspace.getId()));
        apply(order, request);
        return mapperService.toOrderResponse(orderRepository.save(order));
    }

    @Transactional
    public OrderDtos.OrderResponse update(AuthenticatedUser user, UUID id, OrderDtos.OrderRequest request) {
        CustomerOrder order = findOwnedOrder(user.workspaceId(), id);
        apply(order, request);
        return mapperService.toOrderResponse(order);
    }

    @Transactional
    public OrderDtos.OrderResponse updateStatus(AuthenticatedUser user, UUID id, OrderDtos.StatusUpdateRequest request) {
        CustomerOrder order = findOwnedOrder(user.workspaceId(), id);
        order.setStatus(request.status());
        return mapperService.toOrderResponse(order);
    }

    @Transactional
    public OrderDtos.OrderResponse updatePaymentStatus(
            AuthenticatedUser user,
            UUID id,
            OrderDtos.PaymentStatusUpdateRequest request) {
        CustomerOrder order = findOwnedOrder(user.workspaceId(), id);
        order.setPaymentStatus(request.paymentStatus());
        order.setPaymentNote(blankToNull(request.paymentNote()));
        return mapperService.toOrderResponse(order);
    }

    @Transactional
    public OrderDtos.OrderResponse archive(AuthenticatedUser user, UUID id) {
        CustomerOrder order = findOwnedOrder(user.workspaceId(), id);
        order.archive();
        return mapperService.toOrderResponse(order);
    }

    CustomerOrder findOwnedOrder(UUID workspaceId, UUID id) {
        return orderRepository.findByIdAndWorkspaceId(id, workspaceId)
                .orElseThrow(() -> AppException.notFound("Sipariş bulunamadı", "ORDER_NOT_FOUND"));
    }

    private Customer resolveCustomer(AuthenticatedUser user, Workspace workspace, OrderDtos.OrderRequest request) {
        if (request.customerId() != null) {
            return customerService.findOwnedCustomer(user.workspaceId(), request.customerId());
        }
        if (request.inlineCustomer() != null) {
            return customerService.createInline(workspace, request.inlineCustomer());
        }
        throw AppException.badRequest("Sipariş için müşteri seçilmeli veya yeni müşteri girilmeli", "CUSTOMER_REQUIRED");
    }

    private void apply(CustomerOrder order, OrderDtos.OrderRequest request) {
        order.setTitle(request.title().trim());
        order.setDescription(blankToNull(request.description()));
        order.setTotalAmount(request.totalAmount());
        order.setCurrency(blankToNull(request.currency()) == null ? "TRY" : request.currency().trim().toUpperCase());
        order.setStatus(request.status() == null ? OrderStatus.NEW : request.status());
        order.setPaymentStatus(request.paymentStatus() == null ? PaymentStatus.UNPAID : request.paymentStatus());
        order.setPaymentNote(blankToNull(request.paymentNote()));
        order.setDeliveryMethod(request.deliveryMethod() == null ? DeliveryMethod.OTHER : request.deliveryMethod());
        order.setDeliveryAddress(blankToNull(request.deliveryAddress()));
        order.setDeliveryNote(blankToNull(request.deliveryNote()));
        order.setInternalNote(blankToNull(request.internalNote()));
    }

    private String generateOrderCode(UUID workspaceId) {
        long next = orderRepository.countByWorkspaceId(workspaceId) + 1;
        String orderCode;
        do {
            orderCode = "ORD-%06d".formatted(next++);
        } while (orderRepository.existsByWorkspaceIdAndOrderCode(workspaceId, orderCode));
        return orderCode;
    }

    private String blankToNull(String value) {
        return value == null || value.isBlank() ? null : value.trim();
    }

    private String normalizeSearch(String value) {
        return value == null || value.isBlank() ? "" : value.trim();
    }
}
