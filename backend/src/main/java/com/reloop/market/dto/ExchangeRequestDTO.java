
package com.reloop.market.dto;

import java.math.BigDecimal;

import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Positive;
import jakarta.validation.constraints.NotBlank;

import lombok.Getter;
import lombok.Setter;
import lombok.NoArgsConstructor;

@Getter
@Setter
@NoArgsConstructor
public class ExchangeRequestDTO {

    @NotNull(message = "Listing ID is required.")
    private Long listingId;

    @NotNull(message = "Buyer ID is required.")
    private Long buyerId;

    @NotNull(message = "Requested quantity is required.")
    @Positive(message = "Requested quantity must be greater than zero.")
    private BigDecimal requestedQty;

    @NotBlank(message = "Proposed terms are required.")
    private String proposedTerms;

    // Supplier counter-offer details are optional initially.
    @Positive(message = "Counter-offer quantity must be greater than zero.")
    private BigDecimal counterOfferQty;

    private String counterOfferTerms;
}
