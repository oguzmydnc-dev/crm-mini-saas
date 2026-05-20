package com.shopreply.crm.service;

import com.shopreply.crm.dto.TemplateDtos;
import com.shopreply.crm.entity.Customer;
import com.shopreply.crm.entity.CustomerOrder;
import com.shopreply.crm.entity.MessageTemplate;
import com.shopreply.crm.entity.Workspace;
import com.shopreply.crm.exception.AppException;
import com.shopreply.crm.repository.MessageTemplateRepository;
import com.shopreply.crm.repository.WorkspaceRepository;
import com.shopreply.crm.security.AuthenticatedUser;
import com.shopreply.crm.util.TemplateRenderer;
import com.shopreply.crm.util.WhatsAppLinkUtil;
import java.math.BigDecimal;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.UUID;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class TemplateService {
    private final MessageTemplateRepository templateRepository;
    private final WorkspaceRepository workspaceRepository;
    private final CustomerService customerService;
    private final OrderService orderService;
    private final MapperService mapperService;

    public TemplateService(
            MessageTemplateRepository templateRepository,
            WorkspaceRepository workspaceRepository,
            CustomerService customerService,
            OrderService orderService,
            MapperService mapperService) {
        this.templateRepository = templateRepository;
        this.workspaceRepository = workspaceRepository;
        this.customerService = customerService;
        this.orderService = orderService;
        this.mapperService = mapperService;
    }

    @Transactional(readOnly = true)
    public List<TemplateDtos.TemplateResponse> list(AuthenticatedUser user) {
        return templateRepository.findByWorkspaceIdOrderByCreatedAtAsc(user.workspaceId())
                .stream()
                .map(mapperService::toTemplateResponse)
                .toList();
    }

    @Transactional(readOnly = true)
    public TemplateDtos.TemplateResponse get(AuthenticatedUser user, UUID id) {
        return mapperService.toTemplateResponse(findOwnedTemplate(user.workspaceId(), id));
    }

    @Transactional
    public TemplateDtos.TemplateResponse create(AuthenticatedUser user, TemplateDtos.TemplateRequest request) {
        Workspace workspace = workspaceRepository.findById(user.workspaceId())
                .orElseThrow(() -> AppException.notFound("Çalışma alanı bulunamadı", "WORKSPACE_NOT_FOUND"));
        MessageTemplate template = new MessageTemplate(
                workspace,
                request.name().trim(),
                request.category(),
                request.body().trim());
        return mapperService.toTemplateResponse(templateRepository.save(template));
    }

    @Transactional
    public TemplateDtos.TemplateResponse update(AuthenticatedUser user, UUID id, TemplateDtos.TemplateRequest request) {
        MessageTemplate template = findOwnedTemplate(user.workspaceId(), id);
        template.setName(request.name().trim());
        template.setCategory(request.category());
        template.setBody(request.body().trim());
        return mapperService.toTemplateResponse(template);
    }

    @Transactional
    public void delete(AuthenticatedUser user, UUID id) {
        templateRepository.delete(findOwnedTemplate(user.workspaceId(), id));
    }

    @Transactional(readOnly = true)
    public TemplateDtos.TemplateRenderResponse render(
            AuthenticatedUser user,
            UUID id,
            TemplateDtos.TemplateRenderRequest request) {
        MessageTemplate template = findOwnedTemplate(user.workspaceId(), id);
        Workspace workspace = workspaceRepository.findById(user.workspaceId())
                .orElseThrow(() -> AppException.notFound("Çalışma alanı bulunamadı", "WORKSPACE_NOT_FOUND"));

        CustomerOrder order = null;
        Customer customer = null;
        if (request.orderId() != null) {
            order = orderService.findOwnedOrder(user.workspaceId(), request.orderId());
            customer = order.getCustomer();
        } else if (request.customerId() != null) {
            customer = customerService.findOwnedCustomer(user.workspaceId(), request.customerId());
        }

        Map<String, String> variables = new HashMap<>();
        variables.put("customerName", customer == null ? "" : customer.getFullName());
        variables.put("businessName", workspace.getBusinessName());
        variables.put("orderCode", order == null ? "" : order.getOrderCode());
        variables.put("orderTitle", order == null ? "" : order.getTitle());
        variables.put("totalAmount", order == null ? "" : amountToString(order.getTotalAmount()));
        variables.put("paymentStatus", order == null ? "" : order.getPaymentStatus().name());
        variables.put("deliveryAddress", order == null ? "" : safe(order.getDeliveryAddress()));

        String renderedMessage = TemplateRenderer.render(template.getBody(), variables);
        String whatsappUrl = customer == null ? null : WhatsAppLinkUtil.buildWaMeLink(customer.getPhoneNumber(), renderedMessage);
        return new TemplateDtos.TemplateRenderResponse(renderedMessage, whatsappUrl);
    }

    private MessageTemplate findOwnedTemplate(UUID workspaceId, UUID id) {
        return templateRepository.findByIdAndWorkspaceId(id, workspaceId)
                .orElseThrow(() -> AppException.notFound("Şablon bulunamadı", "TEMPLATE_NOT_FOUND"));
    }

    private String amountToString(BigDecimal amount) {
        return amount == null ? "" : amount.stripTrailingZeros().toPlainString();
    }

    private String safe(String value) {
        return value == null ? "" : value;
    }
}
