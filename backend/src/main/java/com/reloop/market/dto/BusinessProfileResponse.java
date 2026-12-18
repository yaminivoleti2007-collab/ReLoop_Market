
package com.reloop.market.dto;

import java.time.LocalDateTime;

public class BusinessProfileResponse {

    private Long id;
    private Long userId;
    private String organizationName;
    private String businessType;
    private String verificationStatus;
    private String serviceArea;
    private Long verifiedBy;
    private LocalDateTime verificationReviewedAt;
    private String verificationNotes;

    public BusinessProfileResponse(
            Long id,
            Long userId,
            String organizationName,
            String businessType,
            String verificationStatus,
            String serviceArea,
            Long verifiedBy,
            LocalDateTime verificationReviewedAt,
            String verificationNotes) {

        this.id = id;
        this.userId = userId;
        this.organizationName = organizationName;
        this.businessType = businessType;
        this.verificationStatus = verificationStatus;
        this.serviceArea = serviceArea;
        this.verifiedBy = verifiedBy;
        this.verificationReviewedAt = verificationReviewedAt;
        this.verificationNotes = verificationNotes;
    }

    public Long getId() {
        return id;
    }

    public Long getUserId() {
        return userId;
    }

    public String getOrganizationName() {
        return organizationName;
    }

    public String getBusinessType() {
        return businessType;
    }

    public String getVerificationStatus() {
        return verificationStatus;
    }

    public String getServiceArea() {
        return serviceArea;
    }

    public Long getVerifiedBy() {
        return verifiedBy;
    }

    public LocalDateTime getVerificationReviewedAt() {
        return verificationReviewedAt;
    }

    public String getVerificationNotes() {
        return verificationNotes;
    }
}
