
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
public class HandoverProofResponse {

    private Long id;
    private Long exchangeId;
    private Long confirmedBy;
    private String confirmedRole;
    private BigDecimal confirmedQty;
    private String proofUrl;
    private LocalDateTime confirmedAt;
}
