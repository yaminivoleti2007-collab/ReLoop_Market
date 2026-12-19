package com.reloop.market.controllers;

import java.util.List;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import com.reloop.market.dto.ExchangeActionRequest;
import com.reloop.market.dto.ExchangeRequestCreateDTO;
import com.reloop.market.dto.ExchangeResponse;
import com.reloop.market.models.Exchange;
import com.reloop.market.services.ExchangeService;

@RestController
@RequestMapping("/api/exchanges")
public class ExchangeController {

    private final ExchangeService exchangeService;

    public ExchangeController(ExchangeService exchangeService) {
        this.exchangeService = exchangeService;
    }

    @PreAuthorize("hasAnyRole('SUPPLIER', 'BUYER')")
    @PostMapping
    public ResponseEntity<?> createExchange(
            @RequestBody ExchangeRequestCreateDTO request) {

        try {
            Exchange saved = exchangeService.createExchange(request);

            return ResponseEntity.status(HttpStatus.CREATED)
                    .body(convertToResponse(saved));

        } catch (AccessDeniedException e) {
            return ResponseEntity.status(HttpStatus.FORBIDDEN)
                    .body(e.getMessage());

        } catch (IllegalArgumentException e) {
            return ResponseEntity.badRequest().body(e.getMessage());
        }
    }

    @PreAuthorize("hasAnyRole('SUPPLIER', 'BUYER')")
    @GetMapping("/{id}")
    public ResponseEntity<?> getExchangeById(@PathVariable Long id) {

        try {
            Exchange exchange = exchangeService.getExchangeById(id);

            if (exchange == null) {
                return ResponseEntity.notFound().build();
            }

            return ResponseEntity.ok(convertToResponse(exchange));

        } catch (AccessDeniedException e) {
            return ResponseEntity.status(HttpStatus.FORBIDDEN)
                    .body(e.getMessage());
        }
    }

    @PreAuthorize("hasAnyRole('SUPPLIER', 'BUYER')")
    @GetMapping
    public List<ExchangeResponse> getAllExchanges() {

        return exchangeService.getAllExchanges()
                .stream()
                .map(this::convertToResponse)
                .toList();
    }

    @PreAuthorize("hasRole('BUYER')")
    @PostMapping("/{id}/reschedule")
    public ResponseEntity<?> requestReschedule(
            @PathVariable Long id,
            @RequestBody ExchangeActionRequest dto) {

        return handle(() ->
                exchangeService.requestReschedule(id, dto));
    }

    @PreAuthorize("hasRole('SUPPLIER')")
    @PutMapping("/{id}/reschedule-response")
    public ResponseEntity<?> respondToReschedule(
            @PathVariable Long id,
            @RequestParam String decision) {

        return handle(() ->
                exchangeService.respondToReschedule(id, decision));
    }

    @PreAuthorize("hasRole('BUYER')")
    @PostMapping("/{id}/cancellation")
    public ResponseEntity<?> requestCancellation(
            @PathVariable Long id,
            @RequestBody ExchangeActionRequest dto) {

        return handle(() ->
                exchangeService.requestCancellation(id, dto));
    }

    @PreAuthorize("hasRole('SUPPLIER')")
    @PutMapping("/{id}/cancellation-response")
    public ResponseEntity<?> respondToCancellation(
            @PathVariable Long id,
            @RequestParam String decision) {

        return handle(() ->
                exchangeService.respondToCancellation(id, decision));
    }

    private ResponseEntity<?> handle(
            java.util.function.Supplier<Exchange> action) {

        try {
            Exchange exchange = action.get();

            if (exchange == null) {
                return ResponseEntity.notFound().build();
            }

            return ResponseEntity.ok(convertToResponse(exchange));

        } catch (AccessDeniedException e) {
            return ResponseEntity.status(HttpStatus.FORBIDDEN)
                    .body(e.getMessage());

        } catch (IllegalArgumentException e) {
            return ResponseEntity.badRequest()
                    .body(e.getMessage());
        }
    }

    private ExchangeResponse convertToResponse(Exchange exchange) {

        return new ExchangeResponse(
                exchange.getId(),
                exchange.getRequest().getId(),
                exchange.getAgreedQty(),
                exchange.getAgreedPricePerUnit(),
                exchange.getPickupSlot(),
                exchange.getStatus(),
                exchange.getCreatedAt(),
                exchange.getUpdatedAt(),
                exchange.getRescheduleRequestedSlot(),
                exchange.getRescheduleReason(),
                exchange.getRescheduleStatus(),
                exchange.getCancellationReason(),
                exchange.getCancellationStatus()
        );
    }
}