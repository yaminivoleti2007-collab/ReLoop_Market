package com.reloop.market.dto;

import java.time.LocalDateTime;

import lombok.Getter;
import lombok.Setter;
import lombok.NoArgsConstructor;

@Getter
@Setter
@NoArgsConstructor
public class ExchangeActionRequest {

    private LocalDateTime requestedPickupSlot;

    private String reason;
}