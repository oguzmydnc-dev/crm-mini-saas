package com.shopreply.crm.repository;

import com.shopreply.crm.entity.Customer;
import java.util.List;
import java.util.Optional;
import java.util.UUID;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

public interface CustomerRepository extends JpaRepository<Customer, UUID> {
    Optional<Customer> findByIdAndWorkspaceId(UUID id, UUID workspaceId);

    long countByWorkspaceIdAndArchivedAtIsNull(UUID workspaceId);

    @Query("""
            select c from Customer c
            where c.workspace.id = :workspaceId
              and (:archived is null
                   or (:archived = true and c.archivedAt is not null)
                   or (:archived = false and c.archivedAt is null))
              and (:search = ''
                   or lower(c.fullName) like lower(concat('%', :search, '%'))
                   or lower(coalesce(c.phoneNumber, '')) like lower(concat('%', :search, '%'))
                   or lower(coalesce(c.instagramUsername, '')) like lower(concat('%', :search, '%')))
            order by c.updatedAt desc
            """)
    List<Customer> search(
            @Param("workspaceId") UUID workspaceId,
            @Param("search") String search,
            @Param("archived") Boolean archived);
}
