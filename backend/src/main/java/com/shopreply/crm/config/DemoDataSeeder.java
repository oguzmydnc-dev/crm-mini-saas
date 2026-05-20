package com.shopreply.crm.config;

import com.shopreply.crm.entity.AppUser;
import com.shopreply.crm.entity.Customer;
import com.shopreply.crm.entity.CustomerOrder;
import com.shopreply.crm.entity.DeliveryMethod;
import com.shopreply.crm.entity.OrderStatus;
import com.shopreply.crm.entity.PaymentStatus;
import com.shopreply.crm.entity.Workspace;
import com.shopreply.crm.repository.CustomerRepository;
import com.shopreply.crm.repository.MessageTemplateRepository;
import com.shopreply.crm.repository.OrderRepository;
import com.shopreply.crm.repository.UserRepository;
import com.shopreply.crm.repository.WorkspaceRepository;
import com.shopreply.crm.service.DefaultTemplateFactory;
import com.shopreply.crm.util.PhoneNumberUtil;
import java.math.BigDecimal;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.ApplicationArguments;
import org.springframework.boot.ApplicationRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

@Component
public class DemoDataSeeder implements ApplicationRunner {
    private final boolean enabled;
    private final WorkspaceRepository workspaceRepository;
    private final UserRepository userRepository;
    private final CustomerRepository customerRepository;
    private final OrderRepository orderRepository;
    private final MessageTemplateRepository templateRepository;
    private final PasswordEncoder passwordEncoder;

    public DemoDataSeeder(
            @Value("${app.demo-data.enabled}") boolean enabled,
            WorkspaceRepository workspaceRepository,
            UserRepository userRepository,
            CustomerRepository customerRepository,
            OrderRepository orderRepository,
            MessageTemplateRepository templateRepository,
            PasswordEncoder passwordEncoder) {
        this.enabled = enabled;
        this.workspaceRepository = workspaceRepository;
        this.userRepository = userRepository;
        this.customerRepository = customerRepository;
        this.orderRepository = orderRepository;
        this.templateRepository = templateRepository;
        this.passwordEncoder = passwordEncoder;
    }

    @Override
    @Transactional
    public void run(ApplicationArguments args) {
        if (!enabled || userRepository.existsByEmailIgnoreCase("demo@shopreply.local")) {
            return;
        }

        Workspace workspace = workspaceRepository.save(new Workspace("Mina Butik"));
        workspace.setBusinessPhone(PhoneNumberUtil.normalizeTurkishPhone("0555 000 11 22"));
        workspace.setInstagramUsername("minabutik");
        workspace.setDefaultCity("İstanbul");
        workspace.setDefaultMessageSignature("Mina Butik");

        userRepository.save(new AppUser(
                workspace,
                "Demo Seller",
                "demo@shopreply.local",
                passwordEncoder.encode("demo1234")));

        templateRepository.saveAll(DefaultTemplateFactory.createFor(workspace));

        Customer ayse = customer("Ayşe Yılmaz", "0555 111 22 33", "ayseyilmaz", workspace);
        Customer elif = customer("Elif Demir", "0555 222 33 44", "elifdemir", workspace);
        Customer zeynep = customer("Zeynep Kaya", "0555 333 44 55", "zeynepkaya", workspace);
        customerRepository.save(ayse);
        customerRepository.save(elif);
        customerRepository.save(zeynep);

        orderRepository.save(order(workspace, ayse, "ORD-000001", "Siyah elbise", "750", PaymentStatus.UNPAID, OrderStatus.NEW));
        orderRepository.save(order(workspace, elif, "ORD-000002", "Ev yapımı mantı 2 kg", "600", PaymentStatus.PARTIALLY_PAID, OrderStatus.PREPARING));
        orderRepository.save(order(workspace, zeynep, "ORD-000003", "Takı seti", "420", PaymentStatus.PAID, OrderStatus.READY_FOR_DELIVERY));
    }

    private Customer customer(String fullName, String phone, String instagram, Workspace workspace) {
        Customer customer = new Customer(workspace);
        customer.setFullName(fullName);
        customer.setPhoneNumber(PhoneNumberUtil.normalizeTurkishPhone(phone));
        customer.setInstagramUsername(instagram);
        customer.setCity("İstanbul");
        return customer;
    }

    private CustomerOrder order(
            Workspace workspace,
            Customer customer,
            String orderCode,
            String title,
            String amount,
            PaymentStatus paymentStatus,
            OrderStatus status) {
        CustomerOrder order = new CustomerOrder(workspace, customer, orderCode);
        order.setTitle(title);
        order.setTotalAmount(new BigDecimal(amount));
        order.setCurrency("TRY");
        order.setPaymentStatus(paymentStatus);
        order.setStatus(status);
        order.setDeliveryMethod(DeliveryMethod.LOCAL_COURIER);
        order.setDeliveryAddress("İstanbul");
        return order;
    }
}
