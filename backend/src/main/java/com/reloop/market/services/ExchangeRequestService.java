
package com.reloop.market.services;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;
import java.util.Set;

import org.springframework.security.access.AccessDeniedException;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.reloop.market.dto.ExchangeRequestDTO;
import com.reloop.market.models.ExchangeRequest;
import com.reloop.market.models.MaterialListing;
import com.reloop.market.models.Users;
import com.reloop.market.repos.ExchangeRequestRepository;
import com.reloop.market.repos.MaterialListingRepository;

@Service
public class ExchangeRequestService {

    private final ExchangeRequestRepository requestRepository;
    private final MaterialListingRepository listingRepository;
    private final AuthenticatedUserService authenticatedUserService;
    private final NotificationService notificationService;

    public ExchangeRequestService(
            ExchangeRequestRepository requestRepository,
            MaterialListingRepository listingRepository,
            NotificationService notificationService,
            AuthenticatedUserService authenticatedUserService) {

        this.requestRepository = requestRepository;
        this.listingRepository = listingRepository;
        this.notificationService = notificationService;
        this.authenticatedUserService = authenticatedUserService;
    }

    public List<ExchangeRequest> getRequestsByListing(Long listingId) {
        return requestRepository.findByListingId(listingId);
    }

    public List<ExchangeRequest> getRequestsForCurrentSupplier() {
        Users supplier = authenticatedUserService.getCurrentUser();

        return requestRepository.findByListing_Supplier_Id(supplier.getId());
    }

    public List<ExchangeRequest> getRequestsByStatus(String status) {
        return requestRepository.findByStatus(status.toUpperCase());
    }

    public ExchangeRequest getRequestById(Long id) {
        return requestRepository.findById(id).orElse(null);
    }

    @Transactional
    public ExchangeRequest createRequest(ExchangeRequestDTO request) {

        Users buyer = authenticatedUserService.getCurrentUser();

        MaterialListing listing = listingRepository
                .findById(request.getListingId())
                .orElse(null);

        if (listing == null) {
            throw new IllegalArgumentException("Material listing not found.");
        }

        if (!"ACTIVE".equalsIgnoreCase(listing.getStatus())) {
            throw new IllegalArgumentException("This listing is not active.");
        }

        if (listing.getSupplier().getId().equals(buyer.getId())) {
            throw new IllegalArgumentException(
                    "You cannot request your own listing.");
        }

        BigDecimal quantity = request.getRequestedQty();

        if (quantity == null || quantity.signum() <= 0) {
            throw new IllegalArgumentException(
                    "Requested quantity must be positive.");
        }

        if (quantity.compareTo(listing.getQuantity()) > 0) {
            throw new IllegalArgumentException(
                    "Requested quantity exceeds available quantity.");
        }

        boolean negotiable = Boolean.TRUE.equals(
                listing.getIsPriceNegotiable());

        BigDecimal buyerOffer = request.getBuyerOfferPrice();

        if (negotiable) {

            if (buyerOffer == null || buyerOffer.signum() <= 0) {
                throw new IllegalArgumentException(
                        "Please enter your proposed price for this negotiable listing.");
            }

        } else if (buyerOffer != null) {

            throw new IllegalArgumentException(
                    "This listing has a fixed price. Bargaining is not allowed.");
        }

        ExchangeRequest exchangeRequest = new ExchangeRequest();

        exchangeRequest.setListing(listing);
        exchangeRequest.setBuyer(buyer);
        exchangeRequest.setRequestedQty(quantity);
        exchangeRequest.setProposedTerms(request.getProposedTerms());
        exchangeRequest.setBuyerOfferPrice(buyerOffer);

        if (!negotiable) {
            exchangeRequest.setAgreedPricePerUnit(
                    listing.getPricePerUnit());
        }

        exchangeRequest.setStatus("PENDING");

        ExchangeRequest savedRequest =
                requestRepository.save(exchangeRequest);

        notificationService.createNotification(
                listing.getSupplier().getId(),
                "You have received a new exchange request from "
                        + buyer.getName() + ".",
                "EXCHANGE_REQUEST"
        );

        return savedRequest;
    }

    public List<ExchangeRequest> getRequestsByBuyer(Long buyerId) {
        return requestRepository.findByBuyerId(buyerId);
    }

    @Transactional
    public ExchangeRequest updateRequestStatus(
            Long id,
            String status,
            String rejectionReason) {

        Users currentUser = authenticatedUserService.getCurrentUser();

        ExchangeRequest request = requestRepository.findById(id)
                .orElse(null);

        if (request == null) {
            return null;
        }

        if (!request.getListing().getSupplier().getId()
                .equals(currentUser.getId())) {
            throw new AccessDeniedException(
                    "You cannot update another supplier's request.");
        }

        if (!"PENDING".equalsIgnoreCase(request.getStatus())) {
            throw new IllegalArgumentException(
                    "Only pending requests can be updated.");
        }

        if (status == null || status.isBlank()) {
            throw new IllegalArgumentException("Status is required.");
        }

        String newStatus = status.trim().toUpperCase();

        if (!Set.of("ACCEPTED", "REJECTED").contains(newStatus)) {
            throw new IllegalArgumentException("Invalid request status.");
        }

        if ("REJECTED".equals(newStatus)) {

            if (rejectionReason == null || rejectionReason.isBlank()) {
                throw new IllegalArgumentException(
                        "Please provide a reason for rejection.");
            }

            if (rejectionReason.trim().length() < 5) {
                throw new IllegalArgumentException(
                        "Rejection reason must contain at least 5 characters.");
            }

            if (rejectionReason.trim().length() > 1000) {
                throw new IllegalArgumentException(
                        "Rejection reason cannot exceed 1000 characters.");
            }

            request.setRejectionReason(rejectionReason.trim());

        } else {

            boolean negotiable = Boolean.TRUE.equals(
                    request.getListing().getIsPriceNegotiable());

            if (negotiable) {

                if (request.getBuyerOfferPrice() == null
                        || request.getBuyerOfferPrice().signum() <= 0) {
                    throw new IllegalArgumentException(
                            "The buyer's price offer is missing.");
                }

                request.setAgreedPricePerUnit(
                        request.getBuyerOfferPrice());

            } else {
                request.setAgreedPricePerUnit(
                        request.getListing().getPricePerUnit());
            }

            request.setRejectionReason(null);
        }

        request.setStatus(newStatus);

        ExchangeRequest savedRequest =
                requestRepository.save(request);

        String message;

        if ("ACCEPTED".equals(newStatus)) {
            message = "Your exchange request has been accepted. Agreed price: ₹"
                    + request.getAgreedPricePerUnit() + " per unit.";
        } else {
            message = "Your exchange request was rejected. Reason: "
                    + request.getRejectionReason();
        }

        notificationService.createNotification(
                request.getBuyer().getId(),
                message,
                "EXCHANGE_" + newStatus
        );

        return savedRequest;
    }

    public boolean isRequestOwner(Long requestId) {

        Users currentUser = authenticatedUserService.getCurrentUser();

        ExchangeRequest request = requestRepository.findById(requestId)
                .orElse(null);

        if (request == null) {
            return false;
        }

        return request.getListing().getSupplier().getId()
                .equals(currentUser.getId());
    }

    public boolean isListingOwner(Long listingId) {

        Users currentUser = authenticatedUserService.getCurrentUser();

        MaterialListing listing = listingRepository.findById(listingId)
                .orElse(null);

        if (listing == null) {
            return false;
        }

        return listing.getSupplier().getId()
                .equals(currentUser.getId());
    }

    @Transactional
    public ExchangeRequest makeCounterOffer(Long id, ExchangeRequestDTO dto) {

        Users currentUser = authenticatedUserService.getCurrentUser();

        ExchangeRequest request = requestRepository.findById(id)
                .orElse(null);

        if (request == null) {
            return null;
        }

        if (!request.getListing().getSupplier().getId()
                .equals(currentUser.getId())) {
            throw new AccessDeniedException(
                    "You cannot make a counter-offer on another supplier's request.");
        }

        if (!"PENDING".equalsIgnoreCase(request.getStatus())) {
            throw new IllegalArgumentException(
                    "Only pending requests can receive counter-offers.");
        }

        BigDecimal counterQty = dto.getCounterOfferQty();
        BigDecimal counterPrice = dto.getCounterOfferPrice();

        if (counterQty == null && counterPrice == null) {
            throw new IllegalArgumentException(
                    "Please provide a counter-offer quantity or price.");
        }

        if (counterQty != null) {

            if (counterQty.signum() <= 0) {
                throw new IllegalArgumentException(
                        "Counter-offer quantity must be positive.");
            }

            if (counterQty.compareTo(
                    request.getListing().getQuantity()) > 0) {
                throw new IllegalArgumentException(
                        "Counter-offer quantity exceeds available quantity.");
            }

            request.setCounterOfferQty(counterQty);
        }

        if (counterPrice != null) {

            if (counterPrice.signum() <= 0) {
                throw new IllegalArgumentException(
                        "Counter-offer price must be positive.");
            }

            if (!Boolean.TRUE.equals(
                    request.getListing().getIsPriceNegotiable())) {
                throw new IllegalArgumentException(
                        "Price negotiation is not allowed for this listing.");
            }

            request.setCounterOfferPrice(counterPrice);
        }

        if (dto.getCounterOfferTerms() == null
                || dto.getCounterOfferTerms().isBlank()) {
            throw new IllegalArgumentException(
                    "Counter-offer terms are required.");
        }

        request.setCounterOfferTerms(dto.getCounterOfferTerms().trim());
        request.setCounteredAt(LocalDateTime.now());
        request.setStatus("COUNTERED");

        ExchangeRequest savedRequest =
                requestRepository.save(request);

        notificationService.createNotification(
                request.getBuyer().getId(),
                "The supplier has made a counter-offer for your exchange request.",
                "COUNTER_OFFER"
        );

        return savedRequest;
    }

    @Transactional
    public ExchangeRequest acceptCounterOffer(Long id) {

        Users currentUser = authenticatedUserService.getCurrentUser();

        ExchangeRequest request = requestRepository.findById(id)
                .orElse(null);

        if (request == null) {
            return null;
        }

        if (!request.getBuyer().getId().equals(currentUser.getId())) {
            throw new AccessDeniedException(
                    "Only the buyer who created this request can accept the counter-offer.");
        }

        if (!"COUNTERED".equalsIgnoreCase(request.getStatus())) {
            throw new IllegalArgumentException(
                    "This request does not have a pending counter-offer.");
        }

        if ((request.getCounterOfferQty() == null
                || request.getCounterOfferQty().signum() <= 0)
                && (request.getCounterOfferPrice() == null
                || request.getCounterOfferPrice().signum() <= 0)) {
            throw new IllegalArgumentException(
                    "The counter-offer details are incomplete.");
        }

        // If supplier only countered the price, retain requested quantity.
        if (request.getCounterOfferQty() == null) {
            request.setCounterOfferQty(request.getRequestedQty());
        }

     // Determine the final agreed price.
        if (request.getCounterOfferPrice() != null) {

            request.setAgreedPricePerUnit(
                    request.getCounterOfferPrice());

        } else if (Boolean.TRUE.equals(
                request.getListing().getIsPriceNegotiable())) {

            request.setAgreedPricePerUnit(
                    request.getBuyerOfferPrice());

        } else {

            request.setAgreedPricePerUnit(
                    request.getListing().getPricePerUnit());
        }

        if (request.getAgreedPricePerUnit() == null) {

            if (Boolean.TRUE.equals(
                    request.getListing().getIsPriceNegotiable())) {

                request.setAgreedPricePerUnit(
                        request.getBuyerOfferPrice());

            } else {

                request.setAgreedPricePerUnit(
                        request.getListing().getPricePerUnit());
            }
        }

        request.setStatus("COUNTER_ACCEPTED");

        ExchangeRequest savedRequest =
                requestRepository.save(request);

        notificationService.createNotification(
                request.getListing().getSupplier().getId(),
                "The buyer has accepted your counter-offer.",
                "COUNTER_ACCEPTED"
        );

        return savedRequest;
    }
    @Transactional
    public ExchangeRequest rejectCounterOffer(Long id) {

        Users currentUser = authenticatedUserService.getCurrentUser();

        ExchangeRequest request = requestRepository.findById(id)
                .orElse(null);

        if (request == null) {
            return null;
        }

        if (!request.getBuyer().getId().equals(currentUser.getId())) {
            throw new AccessDeniedException(
                    "Only the buyer who created this request can reject the counter-offer.");
        }

        if (!"COUNTERED".equalsIgnoreCase(request.getStatus())) {
            throw new IllegalArgumentException(
                    "This request does not have a pending counter-offer.");
        }

        request.setStatus("REJECTED");

        ExchangeRequest savedRequest = requestRepository.save(request);

        notificationService.createNotification(
                request.getListing().getSupplier().getId(),
                "The buyer has rejected your counter-offer for the exchange request.",
                "COUNTER_REJECTED"
        );

        return savedRequest;
    }
}
