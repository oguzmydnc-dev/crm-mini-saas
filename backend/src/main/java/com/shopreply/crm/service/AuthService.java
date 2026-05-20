package com.shopreply.crm.service;

import com.shopreply.crm.dto.AuthDtos;
import com.shopreply.crm.entity.AppUser;
import com.shopreply.crm.entity.Workspace;
import com.shopreply.crm.exception.AppException;
import com.shopreply.crm.repository.MessageTemplateRepository;
import com.shopreply.crm.repository.UserRepository;
import com.shopreply.crm.repository.WorkspaceRepository;
import com.shopreply.crm.security.AuthenticatedUser;
import com.shopreply.crm.security.JwtService;
import java.util.Locale;
import org.springframework.http.HttpStatus;
import org.springframework.security.authentication.BadCredentialsException;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class AuthService {
    private final UserRepository userRepository;
    private final WorkspaceRepository workspaceRepository;
    private final MessageTemplateRepository messageTemplateRepository;
    private final PasswordEncoder passwordEncoder;
    private final JwtService jwtService;

    public AuthService(
            UserRepository userRepository,
            WorkspaceRepository workspaceRepository,
            MessageTemplateRepository messageTemplateRepository,
            PasswordEncoder passwordEncoder,
            JwtService jwtService) {
        this.userRepository = userRepository;
        this.workspaceRepository = workspaceRepository;
        this.messageTemplateRepository = messageTemplateRepository;
        this.passwordEncoder = passwordEncoder;
        this.jwtService = jwtService;
    }

    @Transactional
    public AuthDtos.AuthResponse register(AuthDtos.RegisterRequest request) {
        String email = normalizeEmail(request.email());
        if (userRepository.existsByEmailIgnoreCase(email)) {
            throw AppException.conflict("Bu email ile kayıtlı bir kullanıcı var", "EMAIL_ALREADY_EXISTS");
        }

        Workspace workspace = workspaceRepository.save(new Workspace(request.businessName().trim()));
        workspace.setDefaultMessageSignature(request.businessName().trim());

        AppUser user = userRepository.save(new AppUser(
                workspace,
                request.fullName().trim(),
                email,
                passwordEncoder.encode(request.password())));

        messageTemplateRepository.saveAll(DefaultTemplateFactory.createFor(workspace));

        return new AuthDtos.AuthResponse(jwtService.createToken(user), toUserResponse(user));
    }

    @Transactional(readOnly = true)
    public AuthDtos.AuthResponse login(AuthDtos.LoginRequest request) {
        AppUser user = userRepository.findByEmailIgnoreCase(normalizeEmail(request.email()))
                .orElseThrow(() -> new BadCredentialsException("Bad credentials"));
        if (!passwordEncoder.matches(request.password(), user.getPasswordHash())) {
            throw new BadCredentialsException("Bad credentials");
        }
        return new AuthDtos.AuthResponse(jwtService.createToken(user), toUserResponse(user));
    }

    @Transactional(readOnly = true)
    public AuthDtos.UserResponse me(AuthenticatedUser currentUser) {
        AppUser user = userRepository.findById(currentUser.userId())
                .orElseThrow(() -> new AppException("Kullanıcı bulunamadı", "USER_NOT_FOUND", HttpStatus.UNAUTHORIZED));
        return toUserResponse(user);
    }

    private AuthDtos.UserResponse toUserResponse(AppUser user) {
        return new AuthDtos.UserResponse(
                user.getId(),
                user.getWorkspace().getId(),
                user.getFullName(),
                user.getEmail(),
                user.getWorkspace().getBusinessName());
    }

    private String normalizeEmail(String email) {
        return email.trim().toLowerCase(Locale.ROOT);
    }
}
