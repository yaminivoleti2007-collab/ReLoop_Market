package com.reloop.market.controllers;

import java.util.List;

import org.springframework.http.HttpStatus;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;

import com.reloop.market.dto.BusinessProfileResponse;
import com.reloop.market.dto.BusinessVerificationRequest;
import com.reloop.market.models.BusinessProfile;
import com.reloop.market.services.BusinessProfileService;

@RestController
@RequestMapping("/api/business-profiles")
public class BusinessProfileController {

    private final BusinessProfileService businessProfileService;

    public BusinessProfileController(
            BusinessProfileService businessProfileService) {
        this.businessProfileService = businessProfileService;
    }

    @PreAuthorize("hasRole('SUPPLIER')")
    @GetMapping("/me")
    public BusinessProfileResponse getMyBusinessProfile() {
        try {
            return convertToResponse(
                    businessProfileService.getMyBusinessProfile());
        } catch (IllegalArgumentException e) {
            throw new ResponseStatusException(
                    HttpStatus.NOT_FOUND, e.getMessage());
        }
    }

    @GetMapping("/{id}")
    public BusinessProfileResponse getBusinessProfileById(
            @PathVariable Long id) {
        try {
            return convertToResponse(
                    businessProfileService.getBusinessProfileById(id));
        } catch (IllegalArgumentException e) {
            throw new ResponseStatusException(
                    HttpStatus.NOT_FOUND, e.getMessage());
        }
    }

    // Get pending supplier applications
    @PreAuthorize("hasRole('NETWORK_VERIFIER')")
    @GetMapping("/pending")
    public List<BusinessProfileResponse> getPendingProfiles() {
        return businessProfileService.getPendingProfiles()
                .stream()
                .map(this::convertToResponse)
                .toList();
    }

    // Get supplier applications by status:
    // PENDING, VERIFIED, or REJECTED
    @PreAuthorize("hasRole('NETWORK_VERIFIER')")
    @GetMapping("/status/{status}")
    public List<BusinessProfileResponse> getProfilesByStatus(
            @PathVariable String status) {
        try {
            return businessProfileService.getProfilesByStatus(status)
                    .stream()
                    .map(this::convertToResponse)
                    .toList();
        } catch (IllegalArgumentException e) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST, e.getMessage());
        }
    }

    // Approve or reject a supplier application
    @PreAuthorize("hasRole('NETWORK_VERIFIER')")
    @PutMapping("/{id}/verification")
    public BusinessProfileResponse reviewBusinessProfile(
            @PathVariable Long id,
            @RequestBody BusinessVerificationRequest request) {
        try {
            BusinessProfile updated =
                    businessProfileService.reviewBusinessProfile(id, request);

            return convertToResponse(updated);

        } catch (IllegalArgumentException e) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST, e.getMessage());
        }
    }

    private BusinessProfileResponse convertToResponse(
            BusinessProfile profile) {

        return new BusinessProfileResponse(
                profile.getId(),
                profile.getUser().getId(),
                profile.getOrganizationName(),
                profile.getBusinessType(),
                profile.getVerificationStatus(),
                profile.getServiceArea(),
                profile.getVerifiedBy(),
                profile.getVerificationReviewedAt(),
                profile.getVerificationNotes()
        );
    }
}