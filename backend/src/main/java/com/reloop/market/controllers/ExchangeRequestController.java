
package com.reloop.market.controllers;

import java.util.List;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import com.reloop.market.dto.ExchangeRequestDTO;
import com.reloop.market.dto.ExchangeRequestResponse;
import com.reloop.market.models.ExchangeRequest;
import com.reloop.market.models.Users;
import com.reloop.market.services.AuthenticatedUserService;
import com.reloop.market.services.ExchangeRequestService;

@RestController
@RequestMapping("/api/exchange-requests")
public class ExchangeRequestController {

    private final ExchangeRequestService requestService;
    private final AuthenticatedUserService authenticatedUserService;

    public ExchangeRequestController(
            ExchangeRequestService requestService,
            AuthenticatedUserService authenticatedUserService) {

        this.requestService = requestService;
        this.authenticatedUserService = authenticatedUserService;
    }

    @PreAuthorize("hasRole('BUYER')")
    @PostMapping
    public ResponseEntity<?> createRequest(
            @RequestBody ExchangeRequestDTO request) {

        try {
            ExchangeRequest saved = requestService.createRequest(request);

            return ResponseEntity.status(HttpStatus.CREATED)
                    .body(convertToResponse(saved));

        } catch (IllegalArgumentException e) {
            return ResponseEntity.badRequest().body(e.getMessage());
        }
    }

    @PreAuthorize("hasAnyRole('BUYER', 'SUPPLIER')")
    @GetMapping("/{id}")
    public ResponseEntity<ExchangeRequestResponse> getRequestById(
            @PathVariable Long id) {

        Users currentUser = authenticatedUserService.getCurrentUser();

        ExchangeRequest request = requestService.getRequestById(id);

        if (request == null) {
            return ResponseEntity.notFound().build();
        }

        boolean isBuyer = request.getBuyer().getId()
                .equals(currentUser.getId());

        boolean isSupplier = request.getListing().getSupplier().getId()
                .equals(currentUser.getId());

        if (!isBuyer && !isSupplier) {
            return ResponseEntity.status(HttpStatus.FORBIDDEN).build();
        }

        return ResponseEntity.ok(convertToResponse(request));
    }

    @PreAuthorize("hasRole('BUYER')")
    @GetMapping("/buyer/{buyerId}")
    public ResponseEntity<?> getRequestsByBuyer(
            @PathVariable Long buyerId) {

        Users currentUser = authenticatedUserService.getCurrentUser();

        if (!currentUser.getId().equals(buyerId)) {
            return ResponseEntity.status(HttpStatus.FORBIDDEN).build();
        }

        List<ExchangeRequestResponse> responses =
                requestService.getRequestsByBuyer(currentUser.getId())
                        .stream()
                        .map(this::convertToResponse)
                        .toList();

        return ResponseEntity.ok(responses);
    }

    @PreAuthorize("hasRole('SUPPLIER')")
    @GetMapping("/listing/{listingId}")
    public ResponseEntity<?> getRequestsByListing(
            @PathVariable Long listingId) {

        if (!requestService.isListingOwner(listingId)) {
            return ResponseEntity.status(HttpStatus.FORBIDDEN).build();
        }

        return ResponseEntity.ok(
                requestService.getRequestsByListing(listingId)
                        .stream()
                        .map(this::convertToResponse)
                        .toList()
        );
    }

    @PreAuthorize("hasRole('SUPPLIER')")
    @GetMapping("/supplier")
    public ResponseEntity<List<ExchangeRequestResponse>> getSupplierRequests() {

        List<ExchangeRequestResponse> responses =
                requestService.getRequestsForCurrentSupplier()
                        .stream()
                        .map(this::convertToResponse)
                        .toList();

        return ResponseEntity.ok(responses);
    }

    @PreAuthorize("hasRole('SUPPLIER')")
    @PutMapping("/{id}/status")
    public ResponseEntity<?> updateStatus(
            @PathVariable Long id,
            @RequestParam String status,
            @RequestParam(required = false) String rejectionReason) {

        try {
            ExchangeRequest updated =
                    requestService.updateRequestStatus(
                            id, status, rejectionReason);

            if (updated == null) {
                return ResponseEntity.notFound().build();
            }

            return ResponseEntity.ok(convertToResponse(updated));

        } catch (AccessDeniedException e) {
            return ResponseEntity.status(HttpStatus.FORBIDDEN)
                    .body(e.getMessage());

        } catch (IllegalArgumentException e) {
            return ResponseEntity.badRequest().body(e.getMessage());
        }
    }

    @PreAuthorize("hasRole('SUPPLIER')")
    @PostMapping("/{id}/counter-offer")
    public ResponseEntity<?> makeCounterOffer(
            @PathVariable Long id,
            @RequestBody ExchangeRequestDTO dto) {

        try {
            ExchangeRequest updated =
                    requestService.makeCounterOffer(id, dto);

            if (updated == null) {
                return ResponseEntity.notFound().build();
            }

            return ResponseEntity.ok(convertToResponse(updated));

        } catch (AccessDeniedException e) {
            return ResponseEntity.status(HttpStatus.FORBIDDEN)
                    .body(e.getMessage());

        } catch (IllegalArgumentException e) {
            return ResponseEntity.badRequest().body(e.getMessage());
        }
    }

    @PreAuthorize("hasRole('BUYER')")
    @PostMapping("/{id}/accept-counter-offer")
    public ResponseEntity<?> acceptCounterOffer(
            @PathVariable Long id) {

        try {
            ExchangeRequest updated =
                    requestService.acceptCounterOffer(id);

            if (updated == null) {
                return ResponseEntity.notFound().build();
            }

            return ResponseEntity.ok(convertToResponse(updated));

        } catch (AccessDeniedException e) {
            return ResponseEntity.status(HttpStatus.FORBIDDEN)
                    .body(e.getMessage());

        } catch (IllegalArgumentException e) {
            return ResponseEntity.badRequest().body(e.getMessage());
        }
    }
    @PreAuthorize("hasRole('BUYER')")
    @PostMapping("/{id}/reject-counter-offer")
    public ResponseEntity<?> rejectCounterOffer(
            @PathVariable Long id) {

        try {
            ExchangeRequest updated =
                    requestService.rejectCounterOffer(id);

            if (updated == null) {
                return ResponseEntity.notFound().build();
            }

            return ResponseEntity.ok(convertToResponse(updated));

        } catch (AccessDeniedException e) {
            return ResponseEntity.status(HttpStatus.FORBIDDEN)
                    .body(e.getMessage());

        } catch (IllegalArgumentException e) {
            return ResponseEntity.badRequest().body(e.getMessage());
        }
    }

    private ExchangeRequestResponse convertToResponse(
            ExchangeRequest request) {

        return new ExchangeRequestResponse(
                request.getId(),
                request.getListing().getId(),
                request.getBuyer().getId(),
                request.getRequestedQty(),
                request.getProposedTerms(),
                request.getStatus(),
                request.getCreatedAt(),
                request.getCounterOfferQty(),
                request.getCounterOfferTerms(),
                request.getCounteredAt(),
                request.getRejectionReason(),
                request.getBuyerOfferPrice(),
                request.getCounterOfferPrice(),
                request.getAgreedPricePerUnit()
        );
    }
}
