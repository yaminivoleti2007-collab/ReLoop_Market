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
public class ExchangeResponse {

    private Long id;
    private Long requestId;
    private BigDecimal agreedQty;
    private BigDecimal agreedPricePerUnit;
    private LocalDateTime pickupSlot;
    private String status;
    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;

    private LocalDateTime rescheduleRequestedSlot;
    private String rescheduleReason;
    private String rescheduleStatus;

    private String cancellationReason;
    private String cancellationStatus;
}