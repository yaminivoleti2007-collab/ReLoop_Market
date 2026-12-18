
package com.reloop.market.controllers;

import java.math.BigDecimal;
import org.springframework.data.domain.Page;
import java.util.List;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import com.reloop.market.dto.MaterialListingRequest;
import com.reloop.market.dto.MaterialListingResponse;
import com.reloop.market.models.MaterialListing;
import com.reloop.market.services.MaterialListingService;
import jakarta.validation.Valid;
@RestController
@RequestMapping("/api/listings")
public class MaterialListingController {

    private final MaterialListingService materialListingService;

    public MaterialListingController(
            MaterialListingService materialListingService) {
        this.materialListingService = materialListingService;
    }

    // Get all listings
    @GetMapping
    public List<MaterialListingResponse> getAllListings() {
        return materialListingService.getAllListings()
                .stream()
                .map(this::convertToResponse)
                .toList();
    }

    // Get listing by ID
    @GetMapping("/{id}")
    public ResponseEntity<MaterialListingResponse> getListingById(
            @PathVariable Long id) {

        MaterialListing listing =
                materialListingService.getListingById(id);

        if (listing == null) {
            return ResponseEntity.notFound().build();
        }

        return ResponseEntity.ok(convertToResponse(listing));
    }

    // Get listings by category
    @GetMapping("/category/{category}")
    public List<MaterialListingResponse> getListingsByCategory(
            @PathVariable String category) {

        return materialListingService.getListingsByCategory(category)
                .stream()
                .map(this::convertToResponse)
                .toList();
    }

    // Get listings by supplier
    @GetMapping("/supplier/{supplierId}")
    public List<MaterialListingResponse> getListingsBySupplier(
            @PathVariable Long supplierId) {

        return materialListingService.getListingsBySupplier(supplierId)
                .stream()
                .map(this::convertToResponse)
                .toList();
    }

    // Get listings by status
    @GetMapping("/status/{status}")
    public List<MaterialListingResponse> getListingsByStatus(
            @PathVariable String status) {

        return materialListingService.getListingsByStatus(status)
                .stream()
                .map(this::convertToResponse)
                .toList();
    }
 // Advanced material search with filters and pagination
    @GetMapping("/search")
    public Page<MaterialListingResponse> searchListings(
            @RequestParam(required = false) String category,
            @RequestParam(required = false) String location,
            @RequestParam(required = false) String condition,
            @RequestParam(required = false) BigDecimal minQuantity,
            @RequestParam(required = false) BigDecimal maxQuantity,
            @RequestParam(required = false) String status,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size) {

        return materialListingService.searchListings(
                category,
                location,
                condition,
                minQuantity,
                maxQuantity,
                status,
                page,
                size
        ).map(this::convertToResponse);
    }

    // Create listing
    @PreAuthorize("hasRole('SUPPLIER')")
    @PostMapping
    public ResponseEntity<MaterialListingResponse> createListing(
            @Valid @RequestBody MaterialListingRequest request) {

        MaterialListing savedListing =
                materialListingService.createListing(request);

        return ResponseEntity.status(HttpStatus.CREATED)
                .body(convertToResponse(savedListing));
    }

    // Update listing
    @PreAuthorize("hasRole('SUPPLIER')")
    @PutMapping("/{id}")
    public ResponseEntity<MaterialListingResponse> updateListing(
            @PathVariable Long id,
            @Valid @RequestBody MaterialListingRequest request) {

        try {
            MaterialListing updatedListing =
                    materialListingService.updateListing(id, request);

            if (updatedListing == null) {
                return ResponseEntity.notFound().build();
            }

            return ResponseEntity.ok(
                    convertToResponse(updatedListing));

        } catch (AccessDeniedException e) {
            return ResponseEntity.status(HttpStatus.FORBIDDEN).build();
        }
    }

    // Delete listing
    @PreAuthorize("hasRole('SUPPLIER')")
    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteListing(
            @PathVariable Long id) {

        try {
            boolean deleted =
                    materialListingService.deleteListing(id);

            if (!deleted) {
                return ResponseEntity.notFound().build();
            }

            return ResponseEntity.noContent().build();

        } catch (AccessDeniedException e) {
            return ResponseEntity.status(HttpStatus.FORBIDDEN).build();
        }
    }

    // Convert entity into response DTO

private MaterialListingResponse convertToResponse(
        MaterialListing listing) {

    return new MaterialListingResponse(
            listing.getId(),
            listing.getSupplier().getId(),
            listing.getCategory(),
            listing.getDescription(),
            listing.getComposition(),
            listing.getDimensions(),
            listing.getQuantity(),
            listing.getUnit(),
            listing.getCondition(),
            listing.getLocation(),
            listing.getPricePerUnit(),
            listing.getIsPriceNegotiable(),
            listing.getStatus(),
            listing.getCreatedAt()
    );
}
}
