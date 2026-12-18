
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
public class MaterialListingResponse {

    private Long id;
    private Long supplierId;
    private String category;
    private String description;
    private String composition;
    private String dimensions;
    private BigDecimal quantity;
    private String unit;
    private String condition;
    private String location;
    private BigDecimal pricePerUnit;
    private Boolean isPriceNegotiable;
    private String status;
    private LocalDateTime createdAt;
}
