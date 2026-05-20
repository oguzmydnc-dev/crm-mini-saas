package com.shopreply.crm;

import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import java.util.UUID;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.MvcResult;

@SpringBootTest
@AutoConfigureMockMvc
@ActiveProfiles("test")
class ApiIntegrationTest {
    @Autowired
    private MockMvc mockMvc;

    @Autowired
    private ObjectMapper objectMapper;

    @Test
    void registerLoginCreateCustomerAndOrder() throws Exception {
        String email = "seller-" + UUID.randomUUID() + "@example.com";
        String token = register(email, "Mina Butik");

        mockMvc.perform(post("/api/auth/login")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {
                                  "email": "%s",
                                  "password": "secret123"
                                }
                                """.formatted(email)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.token").isNotEmpty());

        UUID customerId = createCustomer(token, "Ayşe Yılmaz");

        mockMvc.perform(post("/api/orders")
                        .header(HttpHeaders.AUTHORIZATION, bearer(token))
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {
                                  "customerId": "%s",
                                  "title": "Siyah elbise",
                                  "totalAmount": 750,
                                  "paymentStatus": "UNPAID",
                                  "deliveryMethod": "CARGO",
                                  "paymentNote": "Customer will pay by IBAN transfer"
                                }
                                """.formatted(customerId)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.orderCode").value("ORD-000001"))
                .andExpect(jsonPath("$.customer.fullName").value("Ayşe Yılmaz"))
                .andExpect(jsonPath("$.paymentStatus").value("UNPAID"));
    }

    @Test
    void workspaceScopedResourcesReturnNotFoundAcrossWorkspaces() throws Exception {
        String firstToken = register("first-" + UUID.randomUUID() + "@example.com", "Birinci Butik");
        String secondToken = register("second-" + UUID.randomUUID() + "@example.com", "İkinci Butik");
        UUID firstCustomerId = createCustomer(firstToken, "Elif Demir");

        mockMvc.perform(get("/api/customers/{id}", firstCustomerId)
                        .header(HttpHeaders.AUTHORIZATION, bearer(secondToken)))
                .andExpect(status().isNotFound())
                .andExpect(jsonPath("$.code").value("CUSTOMER_NOT_FOUND"));
    }

    @Test
    void protectedEndpointWithoutTokenReturnsUnauthorizedJson() throws Exception {
        mockMvc.perform(get("/api/customers"))
                .andExpect(status().isUnauthorized())
                .andExpect(jsonPath("$.message").value("Unauthorized"))
                .andExpect(jsonPath("$.code").value("UNAUTHORIZED"))
                .andExpect(jsonPath("$.timestamp").isNotEmpty());
    }

    @Test
    void protectedEndpointWithInvalidTokenReturnsUnauthorizedJson() throws Exception {
        mockMvc.perform(get("/api/dashboard/summary")
                        .header(HttpHeaders.AUTHORIZATION, "Bearer not-a-valid-jwt"))
                .andExpect(status().isUnauthorized())
                .andExpect(jsonPath("$.message").value("Unauthorized"))
                .andExpect(jsonPath("$.code").value("UNAUTHORIZED"))
                .andExpect(jsonPath("$.timestamp").isNotEmpty());
    }

    private String register(String email, String businessName) throws Exception {
        MvcResult result = mockMvc.perform(post("/api/auth/register")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {
                                  "fullName": "Demo Seller",
                                  "businessName": "%s",
                                  "email": "%s",
                                  "password": "secret123"
                                }
                                """.formatted(businessName, email)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.user.workspaceId").isNotEmpty())
                .andReturn();
        JsonNode json = objectMapper.readTree(result.getResponse().getContentAsString());
        return json.get("token").asText();
    }

    private UUID createCustomer(String token, String fullName) throws Exception {
        MvcResult result = mockMvc.perform(post("/api/customers")
                        .header(HttpHeaders.AUTHORIZATION, bearer(token))
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {
                                  "fullName": "%s",
                                  "phoneNumber": "0555 111 22 33",
                                  "instagramUsername": "ayseyilmaz",
                                  "city": "İstanbul"
                                }
                                """.formatted(fullName)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.phoneNumber").value("905551112233"))
                .andReturn();
        JsonNode json = objectMapper.readTree(result.getResponse().getContentAsString());
        return UUID.fromString(json.get("id").asText());
    }

    private String bearer(String token) {
        return "Bearer " + token;
    }
}
