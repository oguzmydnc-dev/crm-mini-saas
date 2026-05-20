package com.shopreply.crm.service;

import com.shopreply.crm.dto.CustomerDtos;
import com.shopreply.crm.entity.Customer;
import com.shopreply.crm.entity.Workspace;
import com.shopreply.crm.exception.AppException;
import com.shopreply.crm.repository.CustomerRepository;
import com.shopreply.crm.repository.OrderRepository;
import com.shopreply.crm.repository.WorkspaceRepository;
import com.shopreply.crm.security.AuthenticatedUser;
import com.shopreply.crm.util.PhoneNumberUtil;
import com.shopreply.crm.util.WhatsAppLinkUtil;
import java.util.List;
import java.util.UUID;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class CustomerService {
    private final CustomerRepository customerRepository;
    private final OrderRepository orderRepository;
    private final WorkspaceRepository workspaceRepository;
    private final MapperService mapperService;

    public CustomerService(
            CustomerRepository customerRepository,
            OrderRepository orderRepository,
            WorkspaceRepository workspaceRepository,
            MapperService mapperService) {
        this.customerRepository = customerRepository;
        this.orderRepository = orderRepository;
        this.workspaceRepository = workspaceRepository;
        this.mapperService = mapperService;
    }

    @Transactional(readOnly = true)
    public List<CustomerDtos.CustomerResponse> list(AuthenticatedUser user, String search, Boolean archived) {
        return customerRepository.search(user.workspaceId(), normalizeSearch(search), archived)
                .stream()
                .map(mapperService::toCustomerResponse)
                .toList();
    }

    @Transactional(readOnly = true)
    public CustomerDtos.CustomerDetailResponse get(AuthenticatedUser user, UUID id) {
        Customer customer = findOwnedCustomer(user.workspaceId(), id);
        String whatsappUrl = WhatsAppLinkUtil.buildWaMeLink(customer.getPhoneNumber(), "Merhaba " + customer.getFullName());
        return new CustomerDtos.CustomerDetailResponse(
                mapperService.toCustomerResponse(customer),
                orderRepository.findByWorkspaceIdAndCustomerIdAndArchivedAtIsNullOrderByUpdatedAtDesc(user.workspaceId(), id)
                        .stream()
                        .map(mapperService::toOrderResponse)
                        .toList(),
                whatsappUrl);
    }

    @Transactional
    public CustomerDtos.CustomerResponse create(AuthenticatedUser user, CustomerDtos.CustomerRequest request) {
        Workspace workspace = workspaceRepository.findById(user.workspaceId())
                .orElseThrow(() -> AppException.notFound("Çalışma alanı bulunamadı", "WORKSPACE_NOT_FOUND"));
        Customer customer = new Customer(workspace);
        apply(customer, request);
        return mapperService.toCustomerResponse(customerRepository.save(customer));
    }

    @Transactional
    public CustomerDtos.CustomerResponse update(AuthenticatedUser user, UUID id, CustomerDtos.CustomerRequest request) {
        Customer customer = findOwnedCustomer(user.workspaceId(), id);
        apply(customer, request);
        return mapperService.toCustomerResponse(customer);
    }

    @Transactional
    public CustomerDtos.CustomerResponse archive(AuthenticatedUser user, UUID id) {
        Customer customer = findOwnedCustomer(user.workspaceId(), id);
        customer.archive();
        return mapperService.toCustomerResponse(customer);
    }

    Customer createInline(Workspace workspace, CustomerDtos.CustomerRequest request) {
        Customer customer = new Customer(workspace);
        apply(customer, request);
        return customerRepository.save(customer);
    }

    Customer findOwnedCustomer(UUID workspaceId, UUID id) {
        return customerRepository.findByIdAndWorkspaceId(id, workspaceId)
                .orElseThrow(() -> AppException.notFound("Müşteri bulunamadı", "CUSTOMER_NOT_FOUND"));
    }

    private void apply(Customer customer, CustomerDtos.CustomerRequest request) {
        customer.setFullName(request.fullName().trim());
        customer.setPhoneNumber(PhoneNumberUtil.normalizeTurkishPhone(request.phoneNumber()));
        customer.setInstagramUsername(blankToNull(request.instagramUsername()));
        customer.setAddress(blankToNull(request.address()));
        customer.setCity(blankToNull(request.city()));
        customer.setDistrict(blankToNull(request.district()));
        customer.setNotes(blankToNull(request.notes()));
    }

    private String blankToNull(String value) {
        return value == null || value.isBlank() ? null : value.trim();
    }

    private String normalizeSearch(String value) {
        return value == null || value.isBlank() ? "" : value.trim();
    }
}
