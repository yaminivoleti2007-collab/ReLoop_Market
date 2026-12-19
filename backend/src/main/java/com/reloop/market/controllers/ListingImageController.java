
package com.reloop.market.controllers;

import java.io.IOException;
import java.util.List;

import jakarta.validation.Valid;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import com.reloop.market.dto.ListingImageRequest;
import com.reloop.market.dto.ListingImageResponse;
import com.reloop.market.models.ListingImage;
import com.reloop.market.services.ListingImageService;
import com.reloop.market.services.ImageStorageService;

@RestController
@RequestMapping("/api/listing-images")
public class ListingImageController {

    private final ListingImageService imageService;
    private final ImageStorageService imageStorageService;

    public ListingImageController(
            ListingImageService imageService,
            ImageStorageService imageStorageService) {
        this.imageService = imageService;
        this.imageStorageService = imageStorageService;
    }

    // Upload an actual image file
    @PreAuthorize("hasRole('SUPPLIER')")
    @PostMapping("/upload")
    public ResponseEntity<?> uploadImage(
            @RequestParam("listingId") Long listingId,
            @RequestParam("file") MultipartFile file) {

        try {
        	System.out.println("IMAGE UPLOAD ENDPOINT REACHED");
        	System.out.println("FILE NAME: " + file.getOriginalFilename());
        	System.out.println("FILE SIZE: " + file.getSize());
            String fileName = imageStorageService.storeImage(file);
            

            String fileUrl =
                    "http://localhost:8080/uploads/listing-images/"
                    + fileName;

            ListingImageRequest request = new ListingImageRequest();
            request.setListingId(listingId);
            request.setFileUrl(fileUrl);

            ListingImage savedImage = imageService.addImage(request);

            return ResponseEntity.status(HttpStatus.CREATED)
                    .body(convertToResponse(savedImage));

        } catch (IllegalArgumentException e) {
            return ResponseEntity.badRequest().body(e.getMessage());

        } catch (AccessDeniedException e) {
            return ResponseEntity.status(HttpStatus.FORBIDDEN)
                    .body(e.getMessage());

        } catch (Exception e) {
            e.printStackTrace();
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body("Image upload failed: " + e.getMessage());
        }
    }

    // Add an existing image URL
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

    // Get images for a listing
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

    // Delete an image record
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
