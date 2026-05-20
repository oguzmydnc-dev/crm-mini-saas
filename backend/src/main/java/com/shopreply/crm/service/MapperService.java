package com.shopreply.crm.service;

import com.shopreply.crm.dto.CustomerDtos;
import com.shopreply.crm.dto.OrderDtos;
import com.shopreply.crm.dto.TemplateDtos;
import com.shopreply.crm.entity.Customer;
import com.shopreply.crm.entity.CustomerOrder;
import com.shopreply.crm.entity.MessageTemplate;
import org.springframework.stereotype.Component;

@Component
public class MapperService {
    public CustomerDtos.CustomerSummary toCustomerSummary(Customer customer) {
        return new CustomerDtos.CustomerSummary(
                customer.getId(),
                customer.getFullName(),
                customer.getPhoneNumber(),
                customer.getInstagramUsername());
    }

    public CustomerDtos.CustomerResponse toCustomerResponse(Customer customer) {
        return new CustomerDtos.CustomerResponse(
                customer.getId(),
                customer.getWorkspace().getId(),
                customer.getFullName(),
                customer.getPhoneNumber(),
                customer.getInstagramUsername(),
                customer.getAddress(),
                customer.getCity(),
                customer.getDistrict(),
                customer.getNotes(),
                customer.getCreatedAt(),
                customer.getUpdatedAt(),
                customer.getArchivedAt());
    }

    public OrderDtos.OrderResponse toOrderResponse(CustomerOrder order) {
        return new OrderDtos.OrderResponse(
                order.getId(),
                order.getWorkspace().getId(),
                order.getCustomer().getId(),
                toCustomerSummary(order.getCustomer()),
                order.getOrderCode(),
                order.getTitle(),
                order.getDescription(),
                order.getTotalAmount(),
                order.getCurrency(),
                order.getStatus(),
                order.getPaymentStatus(),
                order.getPaymentNote(),
                order.getDeliveryMethod(),
                order.getDeliveryAddress(),
                order.getDeliveryNote(),
                order.getInternalNote(),
                order.getCreatedAt(),
                order.getUpdatedAt(),
                order.getArchivedAt());
    }

    public TemplateDtos.TemplateResponse toTemplateResponse(MessageTemplate template) {
        return new TemplateDtos.TemplateResponse(
                template.getId(),
                template.getWorkspace().getId(),
                template.getName(),
                template.getCategory(),
                template.getBody(),
                template.getCreatedAt(),
                template.getUpdatedAt());
    }
}
