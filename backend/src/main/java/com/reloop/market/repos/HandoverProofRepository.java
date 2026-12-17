
package com.reloop.market.repos;

import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;
import com.reloop.market.models.HandoverProof;

public interface HandoverProofRepository
        extends JpaRepository<HandoverProof, Long> {

    Optional<HandoverProof> findByExchangeId(Long exchangeId);

}
