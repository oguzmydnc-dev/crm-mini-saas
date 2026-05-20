package com.shopreply.crm.repository;

import com.shopreply.crm.entity.MessageTemplate;
import java.util.List;
import java.util.Optional;
import java.util.UUID;
import org.springframework.data.jpa.repository.JpaRepository;

public interface MessageTemplateRepository extends JpaRepository<MessageTemplate, UUID> {
    List<MessageTemplate> findByWorkspaceIdOrderByCreatedAtAsc(UUID workspaceId);

    Optional<MessageTemplate> findByIdAndWorkspaceId(UUID id, UUID workspaceId);
}
