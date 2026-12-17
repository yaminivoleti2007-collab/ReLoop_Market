
package com.reloop.market.models;

import java.math.BigDecimal;
import java.time.LocalDateTime;

import jakarta.persistence.*;
import lombok.Getter;
import lombok.Setter;
import lombok.NoArgsConstructor;

@Entity
@Table(name = "handover_proofs")
@Getter
@Setter
@NoArgsConstructor
public class HandoverProof {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @OneToOne
    @JoinColumn(name = "exchange_id", nullable = false, unique = true)
    private Exchange exchange;

    @Column(name = "supplier_qty", precision = 12, scale = 2)
    private BigDecimal supplierQty;

    @Column(name = "buyer_qty", precision = 12, scale = 2)
    private BigDecimal buyerQty;

    @Column(name = "proof_url", length = 500)
    private String proofUrl;

    @Column(name = "confirmed_at")
    private LocalDateTime confirmedAt;
}
