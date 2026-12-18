
package com.reloop.market.services;

import java.time.LocalDateTime;
import org.springframework.transaction.annotation.Transactional;
import java.util.List;

import org.springframework.stereotype.Service;

import com.reloop.market.dto.BusinessVerificationRequest;
import com.reloop.market.models.BusinessProfile;
import com.reloop.market.models.Users;
import com.reloop.market.repos.BusinessProfileRepository;

@Service
public class BusinessProfileService {

    private final BusinessProfileRepository businessProfileRepository;
    private final AuthenticatedUserService authenticatedUserService;
    private final NotificationService notificationService;
    public BusinessProfileService(
            BusinessProfileRepository businessProfileRepository,
            NotificationService notificationService,
            AuthenticatedUserService authenticatedUserService) {

        this.businessProfileRepository = businessProfileRepository;
        this.notificationService = notificationService;
        this.authenticatedUserService = authenticatedUserService;
    }

    // Get a business profile by ID
    public BusinessProfile getBusinessProfileById(Long id) {

        return businessProfileRepository.findById(id)
                .orElseThrow(() ->
                        new IllegalArgumentException(
                                "Business profile not found."));
    }

    // Get all profiles waiting for verification
    public List<BusinessProfile> getPendingProfiles() {

        return businessProfileRepository
                .findByVerificationStatus("PENDING");
    }

    // Approve or reject a business profile
    @Transactional
    public BusinessProfile reviewBusinessProfile(
            Long id, BusinessVerificationRequest request) {

        BusinessProfile profile = businessProfileRepository.findById(id)
                .orElseThrow(() ->
                        new IllegalArgumentException(
                                "Business profile not found."));

        String status = request.getVerificationStatus();

        if (status == null) {
            throw new IllegalArgumentException(
                    "Verification status is required.");
        }

        status = status.trim().toUpperCase();

        if (!status.equals("VERIFIED")
                && !status.equals("REJECTED")) {
            throw new IllegalArgumentException(
                    "Status must be VERIFIED or REJECTED.");
        }

        Users verifier = authenticatedUserService.getCurrentUser();
        if (!"NETWORK_VERIFIER".equalsIgnoreCase(verifier.getRole())) {
            throw new org.springframework.security.access.AccessDeniedException(
                    "Only network verifiers can review business profiles.");
        }
        profile.setVerificationStatus(status);
        profile.setVerifiedBy(verifier.getId());
        profile.setVerificationReviewedAt(LocalDateTime.now());
        profile.setVerificationNotes(request.getVerificationNotes());
        BusinessProfile savedProfile =
                businessProfileRepository.save(profile);

        notificationService.createNotification(
                profile.getUser().getId(),
                "Your business profile verification status is now: "
                        + status + ".",
                "BUSINESS_VERIFICATION"
        );

        return savedProfile;
        }
    public BusinessProfile getMyBusinessProfile() {

        Users currentUser = authenticatedUserService.getCurrentUser();

        return businessProfileRepository.findByUserId(currentUser.getId())
                .orElseThrow(() ->
                        new IllegalArgumentException(
                                "Business profile not found."));
    }
}
