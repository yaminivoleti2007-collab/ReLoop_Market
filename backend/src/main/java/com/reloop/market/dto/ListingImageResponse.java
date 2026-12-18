package com.reloop.market.dto;

import lombok.Getter;
import lombok.Setter;
import lombok.NoArgsConstructor;
import lombok.AllArgsConstructor;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
public class ListingImageResponse {

    private Long id;
    private Long listingId;
    private String fileUrl;
}