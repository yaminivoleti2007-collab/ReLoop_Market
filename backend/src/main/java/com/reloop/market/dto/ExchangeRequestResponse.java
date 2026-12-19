
package com.reloop.market.dto;

import java.math.BigDecimal;
import java.time.LocalDateTime;

import lombok.Getter;
import lombok.Setter;
import lombok.NoArgsConstructor;
import lombok.AllArgsConstructor;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
public class ExchangeRequestResponse {

    private Long id;
    private Long listingId;
    private Long buyerId;
    private BigDecimal requestedQty;
    private String proposedTerms;
    private String status;
    private LocalDateTime createdAt;

    private BigDecimal counterOfferQty;
    private String counterOfferTerms;
    private LocalDateTime counteredAt;

    private String rejectionReason;

    private BigDecimal buyerOfferPrice;
    private BigDecimal counterOfferPrice;
    private BigDecimal agreedPricePerUnit;
}
