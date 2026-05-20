package com.shopreply.crm.dto;

import java.util.List;

public final class DashboardDtos {
    private DashboardDtos() {
    }

    public record DashboardSummaryResponse(
            long totalCustomers,
            long activeOrders,
            long ordersWaitingForPayment,
            long ordersReadyForDelivery,
            long todaysOrderCount,
            List<OrderDtos.OrderResponse> recentlyUpdatedOrders) {
    }
}
