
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

    @ManyToOne
    @JoinColumn(name = "exchange_id", nullable = false)
    private Exchange exchange;

    @Column(name = "confirmed_by", nullable = false)
    private Long confirmedBy;

    @Column(name = "confirmed_role", nullable = false, length = 20)
    private String confirmedRole;

    @Column(name = "confirmed_qty", nullable = false, precision = 12, scale = 2)
    private BigDecimal confirmedQty;

    @Column(name = "proof_url", length = 500)
    private String proofUrl;

    @Column(name = "confirmed_at", nullable = false)
    private LocalDateTime confirmedAt;
}
