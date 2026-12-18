
package com.reloop.market.services;

import java.math.BigDecimal;
import java.util.List;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.stereotype.Service;

import com.reloop.market.dto.MaterialListingRequest;
import com.reloop.market.models.BusinessProfile;
import com.reloop.market.models.MaterialListing;
import com.reloop.market.models.Users;
import com.reloop.market.repos.BusinessProfileRepository;
import com.reloop.market.repos.MaterialListingRepository;

@Service
public class MaterialListingService {

    private final MaterialListingRepository listingRepository;
    private final AuthenticatedUserService authenticatedUserService;
    private final BusinessProfileRepository businessProfileRepository;

    public MaterialListingService(
            MaterialListingRepository listingRepository,
            BusinessProfileRepository businessProfileRepository,
            AuthenticatedUserService authenticatedUserService) {

        this.listingRepository = listingRepository;
        this.businessProfileRepository = businessProfileRepository;
        this.authenticatedUserService = authenticatedUserService;
    }

    // Get all listings
    public List<MaterialListing> getAllListings() {
        return listingRepository.findAll();
    }

    // Get listing by ID
    public MaterialListing getListingById(Long id) {
        return listingRepository.findById(id).orElse(null);
    }

    // Get listings by supplier
    public List<MaterialListing> getListingsBySupplier(Long supplierId) {
        return listingRepository.findBySupplierId(supplierId);
    }

    // Get listings by category
    public List<MaterialListing> getListingsByCategory(String category) {
        return listingRepository.findByCategory(category);
    }

    // Get listings by status
    public List<MaterialListing> getListingsByStatus(String status) {
        return listingRepository.findByStatus(status);
    }

    // Create listing
    public MaterialListing createListing(MaterialListingRequest request) {

        validatePrice(request);

        Users supplier = authenticatedUserService.getCurrentUser();

        BusinessProfile businessProfile = businessProfileRepository
                .findByUserId(supplier.getId())
                .orElseThrow(() -> new IllegalArgumentException(
                        "Business profile not found."));

        if (!"VERIFIED".equalsIgnoreCase(
                businessProfile.getVerificationStatus())) {

            throw new AccessDeniedException(
                    "Your business must be verified before creating listings.");
        }

        MaterialListing listing = new MaterialListing();

        listing.setSupplier(supplier);
        listing.setCategory(request.getCategory());
        listing.setDescription(request.getDescription());
        listing.setComposition(request.getComposition());
        listing.setDimensions(request.getDimensions());
        listing.setQuantity(request.getQuantity());
        listing.setUnit(request.getUnit());
        listing.setCondition(request.getCondition());
        listing.setLocation(request.getLocation());

        // Material pricing
        listing.setPricePerUnit(request.getPricePerUnit());
        listing.setIsPriceNegotiable(
                request.getIsPriceNegotiable() != null
                        ? request.getIsPriceNegotiable()
                        : false
        );

        listing.setStatus("ACTIVE");

        return listingRepository.save(listing);
    }

    // Update listing
    public MaterialListing updateListing(
            Long id, MaterialListingRequest request) {

        validatePrice(request);

        Users supplier = authenticatedUserService.getCurrentUser();

        BusinessProfile businessProfile = businessProfileRepository
                .findByUserId(supplier.getId())
                .orElseThrow(() -> new IllegalArgumentException(
                        "Business profile not found."));

        if (!"VERIFIED".equalsIgnoreCase(
                businessProfile.getVerificationStatus())) {

            throw new AccessDeniedException(
                    "Your business must be verified before updating listings.");
        }

        MaterialListing listing = listingRepository.findById(id)
                .orElse(null);

        if (listing == null) {
            return null;
        }

        if (!listing.getSupplier().getId().equals(supplier.getId())) {
            throw new AccessDeniedException(
                    "You cannot update another supplier's listing.");
        }

        listing.setCategory(request.getCategory());
        listing.setDescription(request.getDescription());
        listing.setComposition(request.getComposition());
        listing.setDimensions(request.getDimensions());
        listing.setQuantity(request.getQuantity());
        listing.setUnit(request.getUnit());
        listing.setCondition(request.getCondition());
        listing.setLocation(request.getLocation());

        // Update material pricing
        listing.setPricePerUnit(request.getPricePerUnit());
        listing.setIsPriceNegotiable(
                request.getIsPriceNegotiable() != null
                        ? request.getIsPriceNegotiable()
                        : false
        );

        return listingRepository.save(listing);
    }

    // Delete listing
    public boolean deleteListing(Long id) {

        Users supplier = authenticatedUserService.getCurrentUser();

        BusinessProfile businessProfile = businessProfileRepository
                .findByUserId(supplier.getId())
                .orElseThrow(() -> new IllegalArgumentException(
                        "Business profile not found."));

        if (!"VERIFIED".equalsIgnoreCase(
                businessProfile.getVerificationStatus())) {

            throw new AccessDeniedException(
                    "Your business must be verified before deleting listings.");
        }

        MaterialListing listing = listingRepository.findById(id)
                .orElse(null);

        if (listing == null) {
            return false;
        }

        if (!listing.getSupplier().getId().equals(supplier.getId())) {
            throw new AccessDeniedException(
                    "You cannot delete another supplier's listing.");
        }

        listingRepository.delete(listing);

        return true;
    }

    // Search and filter listings
    public Page<MaterialListing> searchListings(
            String category,
            String location,
            String condition,
            BigDecimal minQuantity,
            BigDecimal maxQuantity,
            String status,
            int page,
            int size) {

        if (page < 0 || size < 1 || size > 100) {
            throw new IllegalArgumentException(
                    "Page must be non-negative and size must be between 1 and 100.");
        }

        if (minQuantity != null && minQuantity.signum() < 0) {
            throw new IllegalArgumentException(
                    "Minimum quantity cannot be negative.");
        }

        if (maxQuantity != null && maxQuantity.signum() < 0) {
            throw new IllegalArgumentException(
                    "Maximum quantity cannot be negative.");
        }

        if (minQuantity != null && maxQuantity != null
                && minQuantity.compareTo(maxQuantity) > 0) {

            throw new IllegalArgumentException(
                    "Minimum quantity cannot exceed maximum quantity.");
        }

        String normalizedStatus = (status == null || status.isBlank())
                ? "ACTIVE"
                : status.trim().toUpperCase();

        Pageable pageable = PageRequest.of(
                page,
                size,
                Sort.by(Sort.Direction.DESC, "createdAt")
        );

        return listingRepository.searchListings(
                normalize(category),
                normalize(location),
                normalize(condition),
                minQuantity,
                maxQuantity,
                normalizedStatus,
                pageable
        );
    }

    // Validate price
    private void validatePrice(MaterialListingRequest request) {

        if (request.getPricePerUnit() == null) {
            throw new IllegalArgumentException(
                    "Material price is required.");
        }

        if (request.getPricePerUnit().signum() < 0) {
            throw new IllegalArgumentException(
                    "Material price cannot be negative.");
        }
    }

    // Normalize search inputs
    private String normalize(String value) {
        return (value == null || value.isBlank())
                ? null
                : value.trim();
    }
}
