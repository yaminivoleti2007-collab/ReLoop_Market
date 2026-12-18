
package com.reloop.market.services;

import org.springframework.transaction.annotation.Transactional;
import java.time.LocalDateTime;
import java.util.List;

import org.springframework.stereotype.Service;
import org.springframework.security.access.AccessDeniedException;

import com.reloop.market.dto.ListingFlagRequest;
import com.reloop.market.models.ListingFlag;
import com.reloop.market.models.MaterialListing;
import com.reloop.market.models.Users;
import com.reloop.market.repos.ListingFlagRepository;
import com.reloop.market.repos.MaterialListingRepository;

@Service
public class ListingFlagService {

    private final ListingFlagRepository flagRepository;
    private final MaterialListingRepository listingRepository;
    private final AuthenticatedUserService authenticatedUserService;
    private final NotificationService notificationService;

    public ListingFlagService(
            ListingFlagRepository flagRepository,
            MaterialListingRepository listingRepository,
            NotificationService notificationService,
            AuthenticatedUserService authenticatedUserService) {

        this.flagRepository = flagRepository;
        this.listingRepository = listingRepository;
        this.notificationService = notificationService;
        this.authenticatedUserService = authenticatedUserService;
    }

    public ListingFlag createFlag(ListingFlagRequest request) {

        Users reporter = authenticatedUserService.getCurrentUser();

        MaterialListing listing = listingRepository
                .findById(request.getListingId())
                .orElse(null);

        if (listing == null) {
            throw new IllegalArgumentException(
                    "Material listing not found.");
        }

        if (request.getReason() == null
                || request.getReason().isBlank()) {
            throw new IllegalArgumentException(
                    "Report reason is required.");
        }

        ListingFlag flag = new ListingFlag();
        flag.setListing(listing);
        flag.setReporter(reporter);
        flag.setReason(request.getReason().trim());
        flag.setStatus("PENDING");

        return flagRepository.save(flag);
    }

    public List<ListingFlag> getAllFlags() {

        requireVerifier();

        return flagRepository.findAll();
    }

    public List<ListingFlag> getMyFlags() {

        Users currentUser =
                authenticatedUserService.getCurrentUser();

        return flagRepository.findByReporterId(
                currentUser.getId());
    }

    public ListingFlag getFlagById(Long id) {

        Users currentUser =
                authenticatedUserService.getCurrentUser();

        ListingFlag flag =
                flagRepository.findById(id).orElse(null);

        if (flag == null) {
            return null;
        }

        boolean isVerifier =
                "NETWORK_VERIFIER".equalsIgnoreCase(
                        currentUser.getRole());

        boolean isReporter =
                flag.getReporter().getId().equals(
                        currentUser.getId());

        if (!isVerifier && !isReporter) {
            throw new AccessDeniedException(
                    "You cannot view this report.");
        }

        return flag;
    }

    public List<ListingFlag> getFlagsByStatus(String status) {

        requireVerifier();

        if (status == null || status.isBlank()) {
            throw new IllegalArgumentException(
                    "Status is required.");
        }

        String normalizedStatus =
                status.trim().toUpperCase();

        if (!List.of(
                "PENDING",
                "UNDER_REVIEW",
                "RESOLVED",
                "REJECTED"
        ).contains(normalizedStatus)) {
            throw new IllegalArgumentException(
                    "Invalid report status.");
        }

        return flagRepository.findByStatus(normalizedStatus);
    }

    @Transactional
    public ListingFlag updateFlagStatus(
            Long id,
            String status,
            String resolutionNotes) {

        Users verifier = requireVerifier();

        if (status == null || status.isBlank()) {
            throw new IllegalArgumentException(
                    "Status is required.");
        }

        String normalizedStatus =
                status.trim().toUpperCase();

        ListingFlag flag =
                flagRepository.findById(id).orElse(null);

        if (flag == null) {
            return null;
        }

        String currentStatus =
                flag.getStatus().toUpperCase();

        if ("RESOLVED".equals(currentStatus)
                || "REJECTED".equals(currentStatus)) {
            throw new IllegalArgumentException(
                    "This report has already been finalized.");
        }

        if ("PENDING".equals(currentStatus)
                && !"UNDER_REVIEW".equals(normalizedStatus)) {
            throw new IllegalArgumentException(
                    "A pending report must first move to UNDER_REVIEW.");
        }

        if ("UNDER_REVIEW".equals(currentStatus)
                && !List.of("RESOLVED", "REJECTED")
                        .contains(normalizedStatus)) {
            throw new IllegalArgumentException(
                    "An under-review report can only be RESOLVED or REJECTED.");
        }

        if (!List.of(
                "UNDER_REVIEW",
                "RESOLVED",
                "REJECTED"
        ).contains(normalizedStatus)) {
            throw new IllegalArgumentException(
                    "Invalid report status.");
        }

        if ("RESOLVED".equals(normalizedStatus)
                || "REJECTED".equals(normalizedStatus)) {

            if (resolutionNotes == null
                    || resolutionNotes.isBlank()) {
                throw new IllegalArgumentException(
                        "Resolution notes are required.");
            }

            flag.setResolutionNotes(
                    resolutionNotes.trim());
        }

        flag.setStatus(normalizedStatus);
        flag.setReviewedBy(verifier.getId());
        flag.setReviewedAt(LocalDateTime.now());

        ListingFlag savedFlag =
                flagRepository.save(flag);

        String message;

        if ("UNDER_REVIEW".equals(normalizedStatus)) {
            message = "Your listing report is now under review.";
        } else if ("RESOLVED".equals(normalizedStatus)) {
            message = "Your listing report has been resolved. Notes: "
                    + savedFlag.getResolutionNotes();
        } else {
            message = "Your listing report has been rejected. Notes: "
                    + savedFlag.getResolutionNotes();
        }

        notificationService.createNotification(
                flag.getReporter().getId(),
                message,
                "LISTING_FLAG_REVIEW"
        );

        return savedFlag;
    }

    private Users requireVerifier() {

        Users currentUser =
                authenticatedUserService.getCurrentUser();

        if (!"NETWORK_VERIFIER".equalsIgnoreCase(
                currentUser.getRole())) {
            throw new AccessDeniedException(
                    "Only network verifiers can perform this action.");
        }

        return currentUser;
    }
}
