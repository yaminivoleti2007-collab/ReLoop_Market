
package com.reloop.market.models;

import java.math.BigDecimal;
import java.time.LocalDateTime;

import jakarta.persistence.*;
import lombok.Getter;
import lombok.Setter;
import lombok.NoArgsConstructor;

@Entity
@Table(name = "exchange_requests")
@Getter
@Setter
@NoArgsConstructor
public class ExchangeRequest {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne
    @JoinColumn(name = "listing_id", nullable = false)
    private MaterialListing listing;

    @ManyToOne
    @JoinColumn(name = "buyer_id", nullable = false)
    private Users buyer;

    @Column(name = "requested_qty", nullable = false, precision = 12, scale = 2)
    private BigDecimal requestedQty;

    @Column(name = "proposed_terms", columnDefinition = "TEXT")
    private String proposedTerms;

    @Column(name = "status", length = 30)
    private String status = "PENDING";

    @Column(name = "created_at", insertable = false, updatable = false)
    private LocalDateTime createdAt;

    @Column(name = "updated_at", insertable = false, updatable = false)
    private LocalDateTime updatedAt;

    @Column(name = "counter_offer_qty", precision = 12, scale = 2)
    private BigDecimal counterOfferQty;

    @Column(name = "counter_offer_terms", columnDefinition = "TEXT")
    private String counterOfferTerms;

    @Column(name = "countered_at")
    private LocalDateTime counteredAt;

    @Column(name = "rejection_reason", columnDefinition = "TEXT")
    private String rejectionReason;

    // Buyer's proposed price per unit
    @Column(name = "buyer_offer_price", precision = 12, scale = 2)
    private BigDecimal buyerOfferPrice;

    // Supplier's proposed counter price per unit
    @Column(name = "counter_offer_price", precision = 12, scale = 2)
    private BigDecimal counterOfferPrice;

    // Final accepted price per unit
    @Column(name = "agreed_price_per_unit", precision = 12, scale = 2)
    private BigDecimal agreedPricePerUnit;
}
