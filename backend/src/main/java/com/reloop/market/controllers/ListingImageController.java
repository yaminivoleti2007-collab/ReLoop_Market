
package com.reloop.market.controllers;

import java.util.List;
import jakarta.validation.Valid;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import com.reloop.market.dto.ListingImageRequest;
import com.reloop.market.dto.ListingImageResponse;
import com.reloop.market.models.ListingImage;
import com.reloop.market.services.ListingImageService;

@RestController
@RequestMapping("/api/listing-images")
public class ListingImageController {

    private final ListingImageService imageService;

    public ListingImageController(ListingImageService imageService) {
        this.imageService = imageService;
    }

    @PreAuthorize("hasRole('SUPPLIER')")
    @PostMapping
    public ResponseEntity<?> addImage(
            @Valid @RequestBody ListingImageRequest request) {
        try {
            ListingImage savedImage = imageService.addImage(request);

            return ResponseEntity.status(HttpStatus.CREATED)
                    .body(convertToResponse(savedImage));

        } catch (IllegalArgumentException e) {
            return ResponseEntity.badRequest().body(e.getMessage());

        } catch (AccessDeniedException e) {
            return ResponseEntity.status(HttpStatus.FORBIDDEN)
                    .body(e.getMessage());
        }
    }

    @GetMapping("/listing/{listingId}")
    public ResponseEntity<?> getImagesByListing(
            @PathVariable Long listingId) {
        try {
            List<ListingImageResponse> responses =
                    imageService.getImagesByListing(listingId)
                    .stream()
                    .map(this::convertToResponse)
                    .toList();

            return ResponseEntity.ok(responses);

        } catch (IllegalArgumentException e) {
            return ResponseEntity.notFound().build();
        }
    }

    @PreAuthorize("hasRole('SUPPLIER')")
    @DeleteMapping("/{id}")
    public ResponseEntity<?> deleteImage(@PathVariable Long id) {
        try {
            boolean deleted = imageService.deleteImage(id);

            if (!deleted) {
                return ResponseEntity.notFound().build();
            }

            return ResponseEntity.noContent().build();

        } catch (AccessDeniedException e) {
            return ResponseEntity.status(HttpStatus.FORBIDDEN)
                    .body(e.getMessage());
        }
    }

    private ListingImageResponse convertToResponse(ListingImage image) {
        return new ListingImageResponse(
                image.getId(),
                image.getListing().getId(),
                image.getFileUrl()
        );
    }
}
