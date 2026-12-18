
package com.reloop.market.controllers;

import java.util.List;

import jakarta.validation.Valid;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import com.reloop.market.dto.ListingFlagRequest;
import com.reloop.market.dto.ListingFlagResponse;
import com.reloop.market.models.ListingFlag;
import com.reloop.market.models.MaterialListing;
import com.reloop.market.models.Users;
import com.reloop.market.services.ListingFlagService;

@RestController
@RequestMapping("/api/listing-flags")
public class ListingFlagController {

    private final ListingFlagService flagService;

    public ListingFlagController(ListingFlagService flagService) {
        this.flagService = flagService;
    }

    @PreAuthorize("hasAnyRole('SUPPLIER', 'BUYER')")
    @PostMapping
    public ResponseEntity<?> createFlag(
            @Valid @RequestBody ListingFlagRequest request) {

        try {
            ListingFlag saved = flagService.createFlag(request);

            return ResponseEntity.status(HttpStatus.CREATED)
                    .body(convertToResponse(saved));

        } catch (IllegalArgumentException e) {
            return ResponseEntity.badRequest().body(e.getMessage());
        }
    }

    @PreAuthorize("hasRole('NETWORK_VERIFIER')")
    @GetMapping
    public List<ListingFlagResponse> getAllFlags() {

        return flagService.getAllFlags()
                .stream()
                .map(this::convertToResponse)
                .toList();
    }

    @GetMapping("/my-reports")
    public List<ListingFlagResponse> getMyFlags() {

        return flagService.getMyFlags()
                .stream()
                .map(this::convertToResponse)
                .toList();
    }

    @PreAuthorize("hasAnyRole('SUPPLIER', 'BUYER', 'NETWORK_VERIFIER')")
    @GetMapping("/{id}")
    public ResponseEntity<?> getFlagById(@PathVariable Long id) {

        try {
            ListingFlag flag = flagService.getFlagById(id);

            if (flag == null) {
                return ResponseEntity.notFound().build();
            }

            return ResponseEntity.ok(convertToResponse(flag));

        } catch (AccessDeniedException e) {
            return ResponseEntity.status(HttpStatus.FORBIDDEN)
                    .body(e.getMessage());
        }
    }

    @PreAuthorize("hasRole('NETWORK_VERIFIER')")
    @GetMapping("/status/{status}")
    public List<ListingFlagResponse> getFlagsByStatus(
            @PathVariable String status) {

        return flagService.getFlagsByStatus(status)
                .stream()
                .map(this::convertToResponse)
                .toList();
    }

    @PreAuthorize("hasRole('NETWORK_VERIFIER')")
    @PutMapping("/{id}/status")
    public ResponseEntity<?> updateFlagStatus(
            @PathVariable Long id,
            @RequestParam String status,
            @RequestParam(required = false) String resolutionNotes) {

        try {
            ListingFlag updated =
                    flagService.updateFlagStatus(
                            id, status, resolutionNotes);

            if (updated == null) {
                return ResponseEntity.notFound().build();
            }

            return ResponseEntity.ok(convertToResponse(updated));

        } catch (AccessDeniedException e) {
            return ResponseEntity.status(HttpStatus.FORBIDDEN)
                    .body(e.getMessage());

        } catch (IllegalArgumentException e) {
            return ResponseEntity.badRequest()
                    .body(e.getMessage());
        }
    }

    private ListingFlagResponse convertToResponse(ListingFlag flag) {

        MaterialListing listing = flag.getListing();

        Users reporter = flag.getReporter();

        Users supplier = listing != null
                ? listing.getSupplier()
                : null;

        return new ListingFlagResponse(

                // Report ID
                flag.getId(),

                // Listing details
                listing != null ? listing.getId() : null,
                listing != null ? listing.getCategory() : null,
                listing != null ? listing.getDescription() : null,
                listing != null ? listing.getLocation() : null,
                listing != null ? listing.getPricePerUnit() : null,
                listing != null ? listing.getUnit() : null,

                // Supplier details
                supplier != null ? supplier.getId() : null,
                supplier != null ? supplier.getName() : null,

                // Reporter details
                reporter != null ? reporter.getId() : null,
                reporter != null ? reporter.getName() : null,

                // Report information
                flag.getReason(),
                flag.getStatus(),
                flag.getCreatedAt(),

                // Review information
                flag.getReviewedBy(),
                flag.getReviewedAt(),
                flag.getResolutionNotes()
        );
    }
}
