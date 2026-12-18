
package com.reloop.market.models;

import jakarta.persistence.*;
import lombok.Getter;
import lombok.Setter;
import lombok.NoArgsConstructor;

@Entity
@Table(name = "business_profiles")
@Getter
@Setter
@NoArgsConstructor
public class BusinessProfile {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @OneToOne
    @JoinColumn(name = "user_id", nullable = false, unique = true)
    private Users user;

    @Column(name = "organization_name", nullable = false, length = 150)
    private String organizationName;

    @Column(name = "business_type", length = 100)
    private String businessType;

    @Column(name = "verification_status", length = 30)
    private String verificationStatus = "PENDING";

    @Column(name = "service_area", length = 255)
    private String serviceArea;
    @Column(name = "verified_by")
    private Long verifiedBy;

    @Column(name = "verification_reviewed_at")
    private java.time.LocalDateTime verificationReviewedAt;

    @Column(name = "verification_notes", length = 500)
    private String verificationNotes;
}
