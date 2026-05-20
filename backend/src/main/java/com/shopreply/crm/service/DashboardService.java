package com.shopreply.crm.service;

import com.shopreply.crm.dto.DashboardDtos;
import com.shopreply.crm.entity.OrderStatus;
import com.shopreply.crm.entity.PaymentStatus;
import com.shopreply.crm.repository.CustomerRepository;
import com.shopreply.crm.repository.OrderRepository;
import com.shopreply.crm.security.AuthenticatedUser;
import java.time.Instant;
import java.time.LocalDate;
import java.time.ZoneId;
import java.util.List;
import org.springframework.data.domain.PageRequest;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class DashboardService {
    private static final ZoneId TURKEY_ZONE = ZoneId.of("Europe/Istanbul");

    private final CustomerRepository customerRepository;
    private final OrderRepository orderRepository;
    private final MapperService mapperService;

    public DashboardService(
            CustomerRepository customerRepository,
            OrderRepository orderRepository,
            MapperService mapperService) {
        this.customerRepository = customerRepository;
        this.orderRepository = orderRepository;
        this.mapperService = mapperService;
    }

    @Transactional(readOnly = true)
    public DashboardDtos.DashboardSummaryResponse summary(AuthenticatedUser user) {
        LocalDate today = LocalDate.now(TURKEY_ZONE);
        Instant dayStart = today.atStartOfDay(TURKEY_ZONE).toInstant();
        Instant dayEnd = today.plusDays(1).atStartOfDay(TURKEY_ZONE).toInstant();

        return new DashboardDtos.DashboardSummaryResponse(
                customerRepository.countByWorkspaceIdAndArchivedAtIsNull(user.workspaceId()),
                orderRepository.countByWorkspaceIdAndArchivedAtIsNullAndStatusNotIn(
                        user.workspaceId(),
                        List.of(OrderStatus.DELIVERED, OrderStatus.CANCELLED)),
                orderRepository.countByWorkspaceIdAndArchivedAtIsNullAndPaymentStatusIn(
                        user.workspaceId(),
                        List.of(PaymentStatus.UNPAID, PaymentStatus.PARTIALLY_PAID)),
                orderRepository.countByWorkspaceIdAndArchivedAtIsNullAndStatus(
                        user.workspaceId(),
                        OrderStatus.READY_FOR_DELIVERY),
                orderRepository.countByWorkspaceIdAndCreatedAtBetween(user.workspaceId(), dayStart, dayEnd),
                orderRepository.findByWorkspaceIdAndArchivedAtIsNullOrderByUpdatedAtDesc(user.workspaceId(), PageRequest.of(0, 5))
                        .stream()
                        .map(mapperService::toOrderResponse)
                        .toList());
    }
}
