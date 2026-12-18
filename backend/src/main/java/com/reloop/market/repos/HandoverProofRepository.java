
package com.reloop.market.repos;

import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;

import com.reloop.market.models.HandoverProof;

public interface HandoverProofRepository
        extends JpaRepository<HandoverProof, Long> {

    List<HandoverProof> findByExchangeId(Long exchangeId);

    boolean existsByExchangeIdAndConfirmedBy(
            Long exchangeId, Long confirmedBy);
}
