
package com.reloop.market.controllers;

import java.util.List;
import jakarta.validation.Valid;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import com.reloop.market.dto.HandoverProofRequest;
import com.reloop.market.dto.HandoverProofResponse;
import com.reloop.market.models.HandoverProof;
import com.reloop.market.services.HandoverProofService;

@RestController
@RequestMapping("/api/handover-proofs")
public class HandoverProofController {

    private final HandoverProofService proofService;

    public HandoverProofController(HandoverProofService proofService) {
        this.proofService = proofService;
    }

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
