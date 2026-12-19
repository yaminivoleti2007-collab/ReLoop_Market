
package com.reloop.market.services;
import com.reloop.market.repos.HandoverProofRepository;
import com.reloop.market.dto.ExchangeActionRequest;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.util.List;

import org.springframework.stereotype.Service;
import org.springframework.security.access.AccessDeniedException;

import com.reloop.market.dto.ExchangeRequestCreateDTO;
import com.reloop.market.models.Exchange;
import com.reloop.market.models.ExchangeRequest;
import com.reloop.market.models.MaterialListing;
import com.reloop.market.models.Users;
import com.reloop.market.repos.ExchangeRepository;
import com.reloop.market.repos.ExchangeRequestRepository;
import com.reloop.market.repos.MaterialListingRepository;

@Service
public class ExchangeService {

    private final ExchangeRepository exchangeRepository;
    private final ExchangeRequestRepository requestRepository;
    private final AuthenticatedUserService authenticatedUserService;
    private final MaterialListingRepository listingRepository;
    private final NotificationService notificationService;
    private final HandoverProofRepository handoverProofRepository;
    public ExchangeService(
            ExchangeRepository exchangeRepository,
            ExchangeRequestRepository requestRepository,
            MaterialListingRepository listingRepository,
            NotificationService notificationService,
            AuthenticatedUserService authenticatedUserService,
            HandoverProofRepository handoverProofRepository) {

        this.exchangeRepository = exchangeRepository;
        this.requestRepository = requestRepository;
        this.listingRepository = listingRepository;
        this.notificationService = notificationService;
        this.authenticatedUserService = authenticatedUserService;
        this.handoverProofRepository = handoverProofRepository;
    }

    @Transactional
    public Exchange createExchange(ExchangeRequestCreateDTO request) {

        Users currentUser = authenticatedUserService.getCurrentUser();

        ExchangeRequest exchangeRequest = requestRepository
                .findById(request.getRequestId())
                .orElse(null);

        if (exchangeRequest == null) {
            throw new IllegalArgumentException("Exchange request not found.");
        }

        boolean isBuyer = exchangeRequest.getBuyer().getId()
                .equals(currentUser.getId());

        boolean isSupplier = exchangeRequest.getListing()
                .getSupplier().getId()
                .equals(currentUser.getId());

        if (!isBuyer && !isSupplier) {
            throw new AccessDeniedException(
                    "You are not part of this exchange request.");
        }

        if (!"ACCEPTED".equalsIgnoreCase(exchangeRequest.getStatus())
                && !"COUNTER_ACCEPTED".equalsIgnoreCase(
                        exchangeRequest.getStatus())) {

            throw new IllegalArgumentException(
                    "Only accepted requests can become exchanges.");
        }

        if (exchangeRepository.findByRequestId(
                request.getRequestId()).isPresent()) {
            throw new IllegalArgumentException(
                    "An exchange already exists for this request.");
        }

        Long listingId = exchangeRequest.getListing().getId();

        MaterialListing listing = listingRepository
                .findByIdForUpdate(listingId)
                .orElse(null);

        if (listing == null) {
            throw new IllegalArgumentException("Material listing not found.");
        }

        if (!"ACTIVE".equalsIgnoreCase(listing.getStatus())) {
            throw new IllegalArgumentException("This listing is not active.");
        }

        BigDecimal expectedQty =
                "COUNTER_ACCEPTED".equalsIgnoreCase(
                        exchangeRequest.getStatus())
                ? exchangeRequest.getCounterOfferQty()
                : exchangeRequest.getRequestedQty();

        BigDecimal quantity = request.getAgreedQty();

        if (expectedQty == null
                || quantity == null
                || quantity.signum() <= 0
                || quantity.compareTo(expectedQty) > 0
                || quantity.compareTo(listing.getQuantity()) > 0
                || ("COUNTER_ACCEPTED".equalsIgnoreCase(
                        exchangeRequest.getStatus())
                        && quantity.compareTo(expectedQty) != 0)) {

            throw new IllegalArgumentException(
                    "Agreed quantity must be positive and within the requested and available quantities.");
        }

        BigDecimal agreedPrice =
                exchangeRequest.getAgreedPricePerUnit();

        if (agreedPrice == null) {
            agreedPrice = listing.getPricePerUnit();
        }

        if (agreedPrice == null || agreedPrice.signum() < 0) {
            throw new IllegalArgumentException(
                    "The agreed price is invalid.");
        }

        // Reserve the agreed quantity.
        listing.setQuantity(listing.getQuantity().subtract(quantity));
        listingRepository.save(listing);

        Exchange exchange = new Exchange();

        exchange.setRequest(exchangeRequest);
        exchange.setAgreedQty(quantity);
        exchange.setAgreedPricePerUnit(agreedPrice);
        exchange.setPickupSlot(request.getPickupSlot());
        exchange.setStatus("SCHEDULED");

        Exchange savedExchange = exchangeRepository.save(exchange);

        notificationService.createNotification(
                exchangeRequest.getBuyer().getId(),
                "Your exchange has been scheduled successfully. Agreed price: ₹"
                        + agreedPrice + " per unit.",
                "EXCHANGE_SCHEDULED"
        );

        notificationService.createNotification(
                exchangeRequest.getListing().getSupplier().getId(),
                "An exchange for your material listing has been scheduled. Agreed price: ₹"
                        + agreedPrice + " per unit.",
                "EXCHANGE_SCHEDULED"
        );

        return savedExchange;
    }

    public Exchange getExchangeById(Long id) {

        Users currentUser = authenticatedUserService.getCurrentUser();

        Exchange exchange = exchangeRepository.findById(id).orElse(null);

        if (exchange == null) {
            return null;
        }

        ExchangeRequest request = exchange.getRequest();

        boolean isBuyer = request.getBuyer().getId()
                .equals(currentUser.getId());

        boolean isSupplier = request.getListing().getSupplier().getId()
                .equals(currentUser.getId());

        if (!isBuyer && !isSupplier) {
            throw new AccessDeniedException(
                    "You cannot view another user's exchange.");
        }

        return exchange;
    }

    public List<Exchange> getAllExchanges() {

        Users currentUser = authenticatedUserService.getCurrentUser();

        return exchangeRepository.findAll()
                .stream()
                .filter(exchange -> {

                    ExchangeRequest request = exchange.getRequest();

                    boolean isBuyer = request.getBuyer().getId()
                            .equals(currentUser.getId());

                    boolean isSupplier = request.getListing()
                            .getSupplier().getId()
                            .equals(currentUser.getId());

                    return isBuyer || isSupplier;
                })
                .toList();
    }
    private Exchange getExchangeForCurrentUser(Long id) {

        Users user = authenticatedUserService.getCurrentUser();

        Exchange exchange = exchangeRepository.findById(id)
                .orElse(null);

        if (exchange == null) {
            return null;
        }

        ExchangeRequest request = exchange.getRequest();

        boolean isBuyer = request.getBuyer().getId().equals(user.getId());

        boolean isSupplier = request.getListing().getSupplier()
                .getId().equals(user.getId());

        if (!isBuyer && !isSupplier) {
            throw new AccessDeniedException(
                    "You are not part of this exchange.");
        }

        return exchange;
    }

    private void validateReason(String reason) {

        if (reason == null || reason.trim().length() < 5) {
            throw new IllegalArgumentException(
                    "Please provide a reason of at least 5 characters.");
        }

        if (reason.trim().length() > 1000) {
            throw new IllegalArgumentException(
                    "Reason cannot exceed 1000 characters.");
        }
    }

    @Transactional
    public Exchange requestReschedule(
            Long id, ExchangeActionRequest dto) {

        Users buyer = authenticatedUserService.getCurrentUser();

        Exchange exchange = getExchangeForCurrentUser(id);

        if (exchange == null) {
            return null;
        }

        if (!exchange.getRequest().getBuyer().getId()
                .equals(buyer.getId())) {
            throw new AccessDeniedException(
                    "Only the buyer can request rescheduling.");
        }

        if (!"SCHEDULED".equalsIgnoreCase(exchange.getStatus())) {
            throw new IllegalArgumentException(
                    "Only scheduled exchanges can be rescheduled.");
        }

        if (dto.getRequestedPickupSlot() == null
                || !dto.getRequestedPickupSlot().isAfter(
                        java.time.LocalDateTime.now())) {
            throw new IllegalArgumentException(
                    "Please select a future pickup date and time.");
        }

        validateReason(dto.getReason());

        if ("PENDING".equalsIgnoreCase(exchange.getRescheduleStatus())) {
            throw new IllegalArgumentException(
                    "A rescheduling request is already pending.");
        }

        exchange.setRescheduleRequestedSlot(
                dto.getRequestedPickupSlot());

        exchange.setRescheduleReason(dto.getReason().trim());
        exchange.setRescheduleStatus("PENDING");

        Exchange saved = exchangeRepository.save(exchange);

        notificationService.createNotification(
                exchange.getRequest().getListing().getSupplier().getId(),
                "The buyer has requested a new pickup date. Please review the rescheduling request.",
                "RESCHEDULE_REQUEST"
        );

        return saved;
    }

    @Transactional
    public Exchange respondToReschedule(
            Long id, String decision) {

        Users supplier = authenticatedUserService.getCurrentUser();

        Exchange exchange = getExchangeForCurrentUser(id);

        if (exchange == null) {
            return null;
        }

        if (!exchange.getRequest().getListing().getSupplier()
                .getId().equals(supplier.getId())) {
            throw new AccessDeniedException(
                    "Only the supplier can respond to rescheduling.");
        }

        if (!"PENDING".equalsIgnoreCase(exchange.getRescheduleStatus())) {
            throw new IllegalArgumentException(
                    "There is no pending rescheduling request.");
        }

        String result = decision == null ? "" : decision.trim().toUpperCase();

        if (!result.equals("APPROVED") && !result.equals("REJECTED")) {
            throw new IllegalArgumentException(
                    "Decision must be APPROVED or REJECTED.");
        }

        if ("APPROVED".equals(result)) {
            exchange.setPickupSlot(exchange.getRescheduleRequestedSlot());
        }

        exchange.setRescheduleStatus(result);

        Exchange saved = exchangeRepository.save(exchange);

        String message = "APPROVED".equals(result)
                ? "The supplier approved your new pickup date and time."
                : "The supplier rejected your rescheduling request. Your original pickup time remains unchanged.";

        notificationService.createNotification(
                exchange.getRequest().getBuyer().getId(),
                message,
                "RESCHEDULE_" + result
        );

        notificationService.createNotification(
                exchange.getRequest().getListing().getSupplier().getId(),
                "You have " + result.toLowerCase()
                        + " the buyer's rescheduling request.",
                "RESCHEDULE_" + result
        );

        return saved;
    }

    @Transactional
    public Exchange requestCancellation(
            Long id, ExchangeActionRequest dto) {

        Users buyer = authenticatedUserService.getCurrentUser();

        Exchange exchange = getExchangeForCurrentUser(id);

        if (exchange == null) {
            return null;
        }

        if (!exchange.getRequest().getBuyer().getId()
                .equals(buyer.getId())) {
            throw new AccessDeniedException(
                    "Only the buyer can request cancellation.");
        }

        if (!"SCHEDULED".equalsIgnoreCase(exchange.getStatus())) {
            throw new IllegalArgumentException(
                    "Only scheduled exchanges can be cancelled.");
        }

        validateReason(dto.getReason());

        if ("PENDING".equalsIgnoreCase(exchange.getCancellationStatus())) {
            throw new IllegalArgumentException(
                    "A cancellation request is already pending.");
        }

        exchange.setCancellationReason(dto.getReason().trim());
        exchange.setCancellationStatus("PENDING");

        Exchange saved = exchangeRepository.save(exchange);

        notificationService.createNotification(
                exchange.getRequest().getListing().getSupplier().getId(),
                "The buyer has requested cancellation of an exchange. Please review it.",
                "CANCELLATION_REQUEST"
        );

        return saved;
    }

    @Transactional
    public Exchange respondToCancellation(
            Long id, String decision) {

        Users supplier = authenticatedUserService.getCurrentUser();

        Exchange exchange = getExchangeForCurrentUser(id);

        if (exchange == null) {
            return null;
        }

        if (!exchange.getRequest().getListing().getSupplier()
                .getId().equals(supplier.getId())) {
            throw new AccessDeniedException(
                    "Only the supplier can respond to cancellation.");
        }

        if (!"PENDING".equalsIgnoreCase(exchange.getCancellationStatus())) {
            throw new IllegalArgumentException(
                    "There is no pending cancellation request.");
        }

        String result = decision == null ? "" : decision.trim().toUpperCase();

        if (!result.equals("APPROVED") && !result.equals("REJECTED")) {
            throw new IllegalArgumentException(
                    "Decision must be APPROVED or REJECTED.");
        }

        if ("APPROVED".equals(result)) {

            if (!"SCHEDULED".equalsIgnoreCase(exchange.getStatus())) {
                throw new IllegalArgumentException(
                        "This exchange can no longer be cancelled.");
            }

            if (!handoverProofRepository.findByExchangeId(exchange.getId())
                    .isEmpty()) {
                throw new IllegalArgumentException(
                        "Cancellation is not allowed because a handover confirmation has already been submitted.");
            }

            Long listingId = exchange.getRequest().getListing().getId();

            MaterialListing listing = listingRepository
                    .findByIdForUpdate(listingId)
                    .orElseThrow(() -> new IllegalArgumentException(
                            "Material listing not found."));

            listing.setQuantity(
                    listing.getQuantity().add(exchange.getAgreedQty()));

            listingRepository.save(listing);

            exchange.setStatus("CANCELLED");
        }

        exchange.setCancellationStatus(result);

        Exchange saved = exchangeRepository.save(exchange);

        String message = "APPROVED".equals(result)
                ? "The supplier approved your cancellation request. The exchange has been cancelled."
                : "The supplier rejected your cancellation request. The exchange remains scheduled.";

        notificationService.createNotification(
                exchange.getRequest().getBuyer().getId(),
                message,
                "CANCELLATION_" + result
        );

        notificationService.createNotification(
                exchange.getRequest().getListing().getSupplier().getId(),
                "You have " + result.toLowerCase()
                        + " the cancellation request.",
                "CANCELLATION_" + result
        );

        return saved;
    }
}
