package com.reloop.market.dto;

import java.math.BigDecimal;
import java.time.LocalDateTime;

import lombok.Getter;
import lombok.Setter;
import lombok.NoArgsConstructor;

@Getter
@Setter
@NoArgsConstructor
public class ExchangeRequestCreateDTO {

    private Long requestId;
    private BigDecimal agreedQty;
    private LocalDateTime pickupSlot;
}