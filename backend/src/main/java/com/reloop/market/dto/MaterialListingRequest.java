
package com.reloop.market.dto;

import java.math.BigDecimal;

import lombok.Getter;
import lombok.Setter;
import lombok.NoArgsConstructor;

@Getter
@Setter
@NoArgsConstructor
public class MaterialListingRequest {

    private Long supplierId;
    private String category;
    private String description;
    private String composition;
    private String dimensions;
    private BigDecimal quantity;
    private String unit;
    private String conditionGrade;
    private String location;
}
