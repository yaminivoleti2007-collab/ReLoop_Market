
package com.reloop.market.dto;

import java.time.LocalDateTime;
import java.math.BigDecimal;

import lombok.Getter;
import lombok.Setter;
import lombok.NoArgsConstructor;
import lombok.AllArgsConstructor;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
public class ListingFlagResponse {

    private Long id;

    // Reported listing details
    private Long listingId;
    private String listingCategory;
    private String listingDescription;
    private String listingLocation;
    private BigDecimal pricePerUnit;
    private String unit;

    // Supplier details
    private Long supplierId;
    private String supplierName;

    // Reporter details
    private Long reporterId;
    private String reporterName;

    // Report information
    private String reason;
    private String status;
    private LocalDateTime createdAt;

    // Review information
    private Long reviewedBy;
    private LocalDateTime reviewedAt;
    private String resolutionNotes;
}
