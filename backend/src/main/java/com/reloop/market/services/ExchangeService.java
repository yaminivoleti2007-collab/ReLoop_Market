
package com.reloop.market.services;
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
    public ExchangeService(
            ExchangeRepository exchangeRepository,
            ExchangeRequestRepository requestRepository,
            MaterialListingRepository listingRepository,
            NotificationService notificationService,
            AuthenticatedUserService authenticatedUserService) {

        this.exchangeRepository = exchangeRepository;
        this.requestRepository = requestRepository;
        this.listingRepository = listingRepository;
        this.notificationService = notificationService;
        this.authenticatedUserService = authenticatedUserService;
    }

    // Create an exchange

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
                && !"COUNTER_ACCEPTED".equalsIgnoreCase(exchangeRequest.getStatus())) {

            throw new IllegalArgumentException(
                    "Only accepted requests can become exchanges.");
        }

        if (exchangeRepository.findByRequestId(request.getRequestId()).isPresent()) {
            throw new IllegalArgumentException(
                    "An exchange already exists for this request.");
        }

        // Lock the listing to prevent simultaneous stock reservations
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

        BigDecimal quantity = request.getAgreedQty();

        if (quantity == null || quantity.signum() <= 0
                || quantity.compareTo(
                        "COUNTER_ACCEPTED".equalsIgnoreCase(exchangeRequest.getStatus())
                        ? exchangeRequest.getCounterOfferQty()
                        : exchangeRequest.getRequestedQty()
        ) > 0
                || quantity.compareTo(listing.getQuantity()) > 0
                || ("COUNTER_ACCEPTED".equalsIgnoreCase(exchangeRequest.getStatus())
                        && quantity.compareTo(exchangeRequest.getCounterOfferQty()) != 0)) {

            throw new IllegalArgumentException(
                    "Agreed quantity must be positive and within the requested and available quantities.");
        }

        // Reserve the agreed quantity
        listing.setQuantity(listing.getQuantity().subtract(quantity));
        listingRepository.save(listing);

        // Create the exchange
        Exchange exchange = new Exchange();
        exchange.setRequest(exchangeRequest);
        exchange.setAgreedQty(quantity);
        exchange.setPickupSlot(request.getPickupSlot());
        exchange.setStatus("SCHEDULED");

        Exchange savedExchange = exchangeRepository.save(exchange);

        notificationService.createNotification(
                exchangeRequest.getBuyer().getId(),
                "Your exchange has been scheduled successfully.",
                "EXCHANGE_SCHEDULED"
        );

        notificationService.createNotification(
                exchangeRequest.getListing().getSupplier().getId(),
                "An exchange for your material listing has been scheduled.",
                "EXCHANGE_SCHEDULED"
        );

        return savedExchange;   }

    // Get exchange by ID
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

    // Get exchanges involving the logged-in user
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
}
