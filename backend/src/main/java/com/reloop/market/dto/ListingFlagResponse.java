
package com.reloop.market.dto;

import java.time.LocalDateTime;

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
    private Long listingId;
    private Long reporterId;
    private String reason;
    private String status;
    private LocalDateTime createdAt;
    private Long reviewedBy;
    private LocalDateTime reviewedAt;
    private String resolutionNotes;
}
