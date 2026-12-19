package com.reloop.market.models;

import java.math.BigDecimal;
import java.time.LocalDateTime;

import jakarta.persistence.*;
import lombok.Getter;
import lombok.Setter;
import lombok.NoArgsConstructor;

@Entity
@Table(name = "exchanges")
@Getter
@Setter
@NoArgsConstructor
public class Exchange {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @OneToOne
    @JoinColumn(name = "request_id", nullable = false, unique = true)
    private ExchangeRequest request;

    @Column(name = "agreed_qty", nullable = false, precision = 12, scale = 2)
    private BigDecimal agreedQty;

    @Column(name = "agreed_price_per_unit", precision = 12, scale = 2)
    private BigDecimal agreedPricePerUnit;

    @Column(name = "pickup_slot")
    private LocalDateTime pickupSlot;

    @Column(name = "status", length = 30)
    private String status = "SCHEDULED";

    @Column(name = "reschedule_requested_slot")
    private LocalDateTime rescheduleRequestedSlot;

    @Column(name = "reschedule_reason", length = 1000)
    private String rescheduleReason;

    @Column(name = "reschedule_status", length = 30)
    private String rescheduleStatus;

    @Column(name = "cancellation_reason", length = 1000)
    private String cancellationReason;

    @Column(name = "cancellation_status", length = 30)
    private String cancellationStatus;

    @Column(name = "created_at", insertable = false, updatable = false)
    private LocalDateTime createdAt;

    @Column(name = "updated_at", insertable = false, updatable = false)
    private LocalDateTime updatedAt;
}