package com.shopreply.crm.security;

import java.util.UUID;

public record AuthenticatedUser(UUID userId, UUID workspaceId, String email) {
}
