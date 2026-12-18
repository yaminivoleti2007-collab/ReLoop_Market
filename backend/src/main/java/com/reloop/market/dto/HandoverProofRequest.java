
package com.reloop.market.dto;

import java.math.BigDecimal;

import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Positive;
import jakarta.validation.constraints.Size;

import lombok.Getter;
import lombok.Setter;
import lombok.NoArgsConstructor;

@Getter
@Setter
@NoArgsConstructor
public class HandoverProofRequest {

    @NotNull(message = "Exchange ID is required.")
    private Long exchangeId;

    @NotNull(message = "Confirmed quantity is required.")
    @Positive(message = "Confirmed quantity must be greater than zero.")
    private BigDecimal confirmedQty;

    @Size(max = 500, message = "Proof URL cannot exceed 500 characters.")
    private String proofUrl;
}
