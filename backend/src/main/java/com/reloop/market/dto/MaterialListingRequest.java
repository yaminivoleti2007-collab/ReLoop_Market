
package com.reloop.market.dto;

import java.math.BigDecimal;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Positive;
import jakarta.validation.constraints.PositiveOrZero;
import jakarta.validation.constraints.Size;

import lombok.Getter;
import lombok.Setter;
import lombok.NoArgsConstructor;

@Getter
@Setter
@NoArgsConstructor
public class MaterialListingRequest {

    private Long supplierId;

    @NotBlank(message = "Material category is required.")
    @Size(max = 100, message = "Category cannot exceed 100 characters.")
    private String category;

    @NotBlank(message = "Description is required.")
    private String description;

    private String composition;

    private String dimensions;

    @NotNull(message = "Quantity is required.")
    @Positive(message = "Quantity must be greater than zero.")
    private BigDecimal quantity;

    @NotBlank(message = "Unit is required.")
    private String unit;

    @NotBlank(message = "Condition is required.")
    private String condition;

    @NotBlank(message = "Location is required.")
    private String location;

    @NotNull(message = "Price is required.")
    @PositiveOrZero(message = "Price cannot be negative.")
    private BigDecimal pricePerUnit;

    private Boolean isPriceNegotiable = false;
}
