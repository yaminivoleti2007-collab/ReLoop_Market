package com.reloop.market.dto;

import java.math.BigDecimal;

import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.Setter;

@Getter
@Setter
@AllArgsConstructor
public class CategoryReuseResponse {

    private String category;
    private BigDecimal totalQuantity;
}