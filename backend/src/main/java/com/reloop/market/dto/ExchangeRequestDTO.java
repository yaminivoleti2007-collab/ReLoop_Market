
package com.reloop.market.dto;

import java.math.BigDecimal;

import lombok.Getter;
import lombok.Setter;
import lombok.NoArgsConstructor;

@Getter
@Setter
@NoArgsConstructor
public class ExchangeRequestDTO {

    private Long listingId;

    private Long buyerId;

    private BigDecimal requestedQty;

    private String proposedTerms;

    private BigDecimal buyerOfferPrice;

    private BigDecimal counterOfferQty;

    private BigDecimal counterOfferPrice;

    private String counterOfferTerms;
}
