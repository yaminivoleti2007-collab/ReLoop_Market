
package com.reloop.market.repos;

import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;
import com.reloop.market.models.Exchange;

public interface ExchangeRepository
        extends JpaRepository<Exchange, Long> {

    Optional<Exchange> findByRequestId(Long requestId);

    java.util.List<Exchange> findByStatus(String status);

}
