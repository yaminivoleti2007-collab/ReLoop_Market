
package com.reloop.market.controllers;

import java.io.IOException;
import java.util.List;
import java.util.Map;

import jakarta.validation.Valid;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;
import org.springframework.web.servlet.support.ServletUriComponentsBuilder;

import com.reloop.market.dto.HandoverProofRequest;
import com.reloop.market.dto.HandoverProofResponse;
import com.reloop.market.models.HandoverProof;
import com.reloop.market.services.HandoverProofService;
import com.reloop.market.services.ImageStorageService;

@RestController
@RequestMapping("/api/handover-proofs")
public class HandoverProofController {

    private final HandoverProofService proofService;
    private final ImageStorageService imageStorageService;

    public HandoverProofController(
            HandoverProofService proofService,
            ImageStorageService imageStorageService) {
        this.proofService = proofService;
        this.imageStorageService = imageStorageService;
    }

    // Upload handover photograph
    @PreAuthorize("hasAnyRole('SUPPLIER', 'BUYER')")
    @PostMapping("/upload")
    public ResponseEntity<?> uploadProofImage(
            @RequestParam("file") MultipartFile file) {

        try {
            String fileName =
                    imageStorageService.storeHandoverImage(file);

            String fileUrl = ServletUriComponentsBuilder
                    .fromCurrentContextPath()
                    .path("/uploads/handover-proofs/")
                    .path(fileName)
                    .toUriString();

            return ResponseEntity.status(HttpStatus.CREATED)
                    .body(Map.of("proofUrl", fileUrl));

        } catch (IllegalArgumentException e) {
            return ResponseEntity.badRequest()
                    .body(e.getMessage());

        } catch (IOException e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body("Unable to store handover photograph.");
        }
    }

    // Create handover proof
    @PreAuthorize("hasAnyRole('SUPPLIER', 'BUYER')")
    @PostMapping
    public ResponseEntity<?> createProof(
            @Valid @RequestBody HandoverProofRequest request) {

        try {
            HandoverProof saved = proofService.createProof(request);

            return ResponseEntity.status(HttpStatus.CREATED)
                    .body(convertToResponse(saved));

        } catch (AccessDeniedException e) {
            return ResponseEntity.status(HttpStatus.FORBIDDEN)
                    .body(e.getMessage());

        } catch (IllegalArgumentException e) {
            return ResponseEntity.badRequest()
                    .body(e.getMessage());
        }
    }

    // Get proof by ID
    @PreAuthorize("hasAnyRole('SUPPLIER', 'BUYER')")
    @GetMapping("/{id}")
    public ResponseEntity<?> getProofById(@PathVariable Long id) {

        try {
            HandoverProof proof = proofService.getProofById(id);

            if (proof == null) {
                return ResponseEntity.notFound().build();
            }

            return ResponseEntity.ok(convertToResponse(proof));

        } catch (AccessDeniedException e) {
            return ResponseEntity.status(HttpStatus.FORBIDDEN)
                    .body(e.getMessage());
        }
    }

    // Get proofs by exchange
    @PreAuthorize("hasAnyRole('SUPPLIER', 'BUYER')")
    @GetMapping("/exchange/{exchangeId}")
    public ResponseEntity<?> getProofByExchange(
            @PathVariable Long exchangeId) {

        try {
            List<HandoverProofResponse> responses =
                    proofService.getProofByExchange(exchangeId)
                            .stream()
                            .map(this::convertToResponse)
                            .toList();

            return ResponseEntity.ok(responses);

        } catch (AccessDeniedException e) {
            return ResponseEntity.status(HttpStatus.FORBIDDEN)
                    .body(e.getMessage());

        } catch (IllegalArgumentException e) {
            return ResponseEntity.badRequest()
                    .body(e.getMessage());
        }
    }

    private HandoverProofResponse convertToResponse(HandoverProof proof) {

        return new HandoverProofResponse(
                proof.getId(),
                proof.getExchange().getId(),
                proof.getConfirmedBy(),
                proof.getConfirmedRole(),
                proof.getConfirmedQty(),
                proof.getProofUrl(),
                proof.getConfirmedAt()
        );
    }
}
