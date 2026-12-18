
package com.reloop.market.dto;

import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import jakarta.validation.constraints.Pattern;

import lombok.Getter;
import lombok.Setter;
import lombok.NoArgsConstructor;

@Getter
@Setter
@NoArgsConstructor
public class ListingImageRequest {

    @NotNull(message = "Listing ID is required.")
    private Long listingId;

    @NotBlank(message = "Image URL is required.")
    @Size(max = 500, message = "Image URL cannot exceed 500 characters.")
    @Pattern(
        regexp = "https?://.+",
        message = "Enter a valid HTTP or HTTPS image URL."
    )
    private String fileUrl;
}
