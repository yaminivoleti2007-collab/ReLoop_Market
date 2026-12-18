
package com.reloop.market.services;

import java.util.List;

import org.springframework.stereotype.Service;
import org.springframework.security.access.AccessDeniedException;

import com.reloop.market.dto.ListingImageRequest;
import com.reloop.market.models.ListingImage;
import com.reloop.market.models.MaterialListing;
import com.reloop.market.models.Users;
import com.reloop.market.repos.ListingImageRepository;
import com.reloop.market.repos.MaterialListingRepository;

@Service
public class ListingImageService {

    private final ListingImageRepository imageRepository;
    private final MaterialListingRepository listingRepository;
    private final AuthenticatedUserService authenticatedUserService;

    public ListingImageService(
            ListingImageRepository imageRepository,
            MaterialListingRepository listingRepository,
            AuthenticatedUserService authenticatedUserService) {

        this.imageRepository = imageRepository;
        this.listingRepository = listingRepository;
        this.authenticatedUserService = authenticatedUserService;
    }

    // Add an image to a listing
    public ListingImage addImage(ListingImageRequest request) {

        Users currentUser = authenticatedUserService.getCurrentUser();

        MaterialListing listing = listingRepository
                .findById(request.getListingId())
                .orElse(null);

        if (listing == null) {
            throw new IllegalArgumentException("Listing not found.");
        }

        if (!listing.getSupplier().getId().equals(currentUser.getId())) {
            throw new AccessDeniedException(
                    "You cannot add images to another supplier's listing.");
        }

        if (request.getFileUrl() == null
                || request.getFileUrl().isBlank()) {
            throw new IllegalArgumentException("Image URL is required.");
        }

        ListingImage image = new ListingImage();
        image.setListing(listing);
        image.setFileUrl(request.getFileUrl().trim());

        return imageRepository.save(image);
    }

    // Get images belonging to a listing
    public List<ListingImage> getImagesByListing(Long listingId) {

        if (!listingRepository.existsById(listingId)) {
            throw new IllegalArgumentException("Listing not found.");
        }

        return imageRepository.findByListingId(listingId);
    }

    // Delete an image
    public boolean deleteImage(Long id) {

        Users currentUser = authenticatedUserService.getCurrentUser();

        ListingImage image = imageRepository.findById(id)
                .orElse(null);

        if (image == null) {
            return false;
        }

        if (!image.getListing().getSupplier().getId()
                .equals(currentUser.getId())) {
            throw new AccessDeniedException(
                    "You cannot delete another supplier's image.");
        }

        imageRepository.delete(image);

        return true;
    }
}
