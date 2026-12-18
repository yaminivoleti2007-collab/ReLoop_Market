
package com.reloop.market.services;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.security.access.AccessDeniedException;

import com.reloop.market.dto.HandoverProofRequest;
import com.reloop.market.models.Exchange;
import com.reloop.market.models.ExchangeRequest;
import com.reloop.market.models.HandoverProof;
import com.reloop.market.models.Users;
import com.reloop.market.repos.ExchangeRepository;
import com.reloop.market.repos.HandoverProofRepository;

@Service
public class HandoverProofService {

    private final HandoverProofRepository proofRepository;
    private final ExchangeRepository exchangeRepository;
    private final AuthenticatedUserService authenticatedUserService;
    private final NotificationService notificationService;
    public HandoverProofService(
            HandoverProofRepository proofRepository,
            ExchangeRepository exchangeRepository,
            NotificationService notificationService,
            AuthenticatedUserService authenticatedUserService) {

        this.proofRepository = proofRepository;
        this.exchangeRepository = exchangeRepository;
        this.notificationService = notificationService;
        this.authenticatedUserService = authenticatedUserService;
    }

@Transactional
public HandoverProof createProof(HandoverProofRequest request) {

    Users currentUser = authenticatedUserService.getCurrentUser();

    Exchange exchange = exchangeRepository
            .findById(request.getExchangeId())
            .orElse(null);

    if (exchange == null) {
        throw new IllegalArgumentException("Exchange not found.");
    }

    ExchangeRequest exchangeRequest = exchange.getRequest();

    boolean isBuyer = exchangeRequest.getBuyer().getId()
            .equals(currentUser.getId());

    boolean isSupplier = exchangeRequest.getListing()
            .getSupplier().getId().equals(currentUser.getId());

    if (!isBuyer && !isSupplier) {
        throw new AccessDeniedException(
                "You are not part of this exchange.");
    }

    if (proofRepository.existsByExchangeIdAndConfirmedBy(
            request.getExchangeId(), currentUser.getId())) {
        throw new IllegalArgumentException(
                "You have already confirmed this handover.");
    }

    BigDecimal quantity = request.getConfirmedQty();

    if (quantity == null || quantity.signum() <= 0
            || quantity.compareTo(exchange.getAgreedQty()) > 0) {
        throw new IllegalArgumentException(
                "Confirmed quantity must be positive and cannot exceed the agreed quantity.");
    }

    // Check whether the other participant has already confirmed.
    List<HandoverProof> existingConfirmations =
            proofRepository.findByExchangeId(request.getExchangeId());

    if (!existingConfirmations.isEmpty()) {
        BigDecimal previousQuantity =
                existingConfirmations.get(0).getConfirmedQty();

        if (quantity.compareTo(previousQuantity) != 0) {
            throw new IllegalArgumentException(
                    "Confirmed quantity does not match the other participant's confirmation.");
        }
    }

    HandoverProof proof = new HandoverProof();
    proof.setExchange(exchange);
    proof.setConfirmedBy(currentUser.getId());
    proof.setConfirmedRole(isBuyer ? "BUYER" : "SUPPLIER");
    proof.setConfirmedQty(quantity);
    proof.setProofUrl(request.getProofUrl());
    proof.setConfirmedAt(LocalDateTime.now());

    HandoverProof savedProof = proofRepository.save(proof);

    Long otherUserId = isBuyer
            ? exchangeRequest.getListing().getSupplier().getId()
            : exchangeRequest.getBuyer().getId();

    notificationService.createNotification(
            otherUserId,
            currentUser.getName()
                    + " has confirmed the handover for your exchange.",
            "HANDOVER_CONFIRMED"
    );

    List<HandoverProof> confirmations =
            proofRepository.findByExchangeId(request.getExchangeId());

    if (confirmations.size() == 2) {

        exchange.setStatus("COMPLETED");
        exchangeRepository.save(exchange);

        Long buyerId = exchangeRequest.getBuyer().getId();
        Long supplierId = exchangeRequest.getListing()
                .getSupplier().getId();

        notificationService.createNotification(
                buyerId,
                "Your exchange has been completed successfully.",
                "EXCHANGE_COMPLETED"
        );

        notificationService.createNotification(
                supplierId,
                "Your exchange has been completed successfully.",
                "EXCHANGE_COMPLETED"
        );
    }

    return savedProof;
}

    public HandoverProof getProofById(Long id) {

        Users currentUser = authenticatedUserService.getCurrentUser();

        HandoverProof proof = proofRepository.findById(id).orElse(null);

        if (proof == null) {
            return null;
        }

        if (!isParticipant(proof.getExchange(), currentUser)) {
            throw new AccessDeniedException(
                    "You cannot view this handover proof.");
        }

        return proof;
    }

    public List<HandoverProof> getProofByExchange(Long exchangeId) {

        Users currentUser = authenticatedUserService.getCurrentUser();

        Exchange exchange = exchangeRepository.findById(exchangeId)
                .orElse(null);

        if (exchange == null) {
            throw new IllegalArgumentException("Exchange not found.");
        }

        if (!isParticipant(exchange, currentUser)) {
            throw new AccessDeniedException(
                    "You cannot view this handover proof.");
        }

        return proofRepository.findByExchangeId(exchangeId);
    }

    private boolean isParticipant(Exchange exchange, Users user) {

        ExchangeRequest request = exchange.getRequest();

        boolean isBuyer = request.getBuyer().getId()
                .equals(user.getId());

        boolean isSupplier = request.getListing().getSupplier().getId()
                .equals(user.getId());

        return isBuyer || isSupplier;
    }
}
