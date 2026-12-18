
package com.reloop.market.dto;

import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

import lombok.Getter;
import lombok.Setter;
import lombok.NoArgsConstructor;

@Getter
@Setter
@NoArgsConstructor
public class ListingFlagRequest {

    @NotNull(message = "Listing ID is required.")
    private Long listingId;

    // Reporter identity should come from the authenticated user.
    // The service should not trust reporterId sent by the client.
    private Long reporterId;

    @NotBlank(message = "Reason for reporting is required.")
    @Size(max = 2000, message = "Reason cannot exceed 2000 characters.")
    private String reason;
}
