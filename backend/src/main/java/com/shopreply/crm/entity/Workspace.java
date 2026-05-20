package com.shopreply.crm.entity;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import java.util.UUID;

@Entity
@Table(name = "workspaces")
public class Workspace extends AuditableEntity {
    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    private UUID id;

    @Column(name = "business_name", nullable = false, length = 160)
    private String businessName;

    @Column(name = "business_phone", length = 40)
    private String businessPhone;

    @Column(name = "instagram_username", length = 80)
    private String instagramUsername;

    @Column(name = "default_city", length = 120)
    private String defaultCity;

    @Column(name = "default_message_signature", length = 300)
    private String defaultMessageSignature;

    protected Workspace() {
    }

    public Workspace(String businessName) {
        this.businessName = businessName;
    }

    public UUID getId() {
        return id;
    }

    public String getBusinessName() {
        return businessName;
    }

    public void setBusinessName(String businessName) {
        this.businessName = businessName;
    }

    public String getBusinessPhone() {
        return businessPhone;
    }

    public void setBusinessPhone(String businessPhone) {
        this.businessPhone = businessPhone;
    }

    public String getInstagramUsername() {
        return instagramUsername;
    }

    public void setInstagramUsername(String instagramUsername) {
        this.instagramUsername = instagramUsername;
    }

    public String getDefaultCity() {
        return defaultCity;
    }

    public void setDefaultCity(String defaultCity) {
        this.defaultCity = defaultCity;
    }

    public String getDefaultMessageSignature() {
        return defaultMessageSignature;
    }

    public void setDefaultMessageSignature(String defaultMessageSignature) {
        this.defaultMessageSignature = defaultMessageSignature;
    }
}
