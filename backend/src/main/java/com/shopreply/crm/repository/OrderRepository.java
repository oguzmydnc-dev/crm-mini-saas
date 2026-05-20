package com.shopreply.crm.repository;

import com.shopreply.crm.entity.CustomerOrder;
import com.shopreply.crm.entity.OrderStatus;
import com.shopreply.crm.entity.PaymentStatus;
import java.time.Instant;
import java.util.Collection;
import java.util.List;
import java.util.Optional;
import java.util.UUID;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

public interface OrderRepository extends JpaRepository<CustomerOrder, UUID> {
    Optional<CustomerOrder> findByIdAndWorkspaceId(UUID id, UUID workspaceId);

    boolean existsByWorkspaceIdAndOrderCode(UUID workspaceId, String orderCode);

    long countByWorkspaceId(UUID workspaceId);

    long countByWorkspaceIdAndArchivedAtIsNullAndStatusNotIn(UUID workspaceId, Collection<OrderStatus> statuses);

    long countByWorkspaceIdAndArchivedAtIsNullAndPaymentStatusIn(UUID workspaceId, Collection<PaymentStatus> paymentStatuses);

    long countByWorkspaceIdAndArchivedAtIsNullAndStatus(UUID workspaceId, OrderStatus status);

    long countByWorkspaceIdAndCreatedAtBetween(UUID workspaceId, Instant start, Instant end);

    List<CustomerOrder> findByWorkspaceIdAndArchivedAtIsNullOrderByUpdatedAtDesc(UUID workspaceId, Pageable pageable);

    List<CustomerOrder> findByWorkspaceIdAndCustomerIdAndArchivedAtIsNullOrderByUpdatedAtDesc(UUID workspaceId, UUID customerId);

    @Query("""
            select o from CustomerOrder o join o.customer c
            where o.workspace.id = :workspaceId
              and (:archived is null
                   or (:archived = true and o.archivedAt is not null)
                   or (:archived = false and o.archivedAt is null))
              and (:status is null or o.status = :status)
              and (:paymentStatus is null or o.paymentStatus = :paymentStatus)
              and (:search = ''
                   or lower(o.orderCode) like lower(concat('%', :search, '%'))
                   or lower(o.title) like lower(concat('%', :search, '%'))
                   or lower(coalesce(c.fullName, '')) like lower(concat('%', :search, '%'))
                   or lower(coalesce(c.phoneNumber, '')) like lower(concat('%', :search, '%'))
                   or lower(coalesce(c.instagramUsername, '')) like lower(concat('%', :search, '%')))
            order by o.updatedAt desc
            """)
    List<CustomerOrder> search(
            @Param("workspaceId") UUID workspaceId,
            @Param("search") String search,
            @Param("status") OrderStatus status,
            @Param("paymentStatus") PaymentStatus paymentStatus,
            @Param("archived") Boolean archived);
}
