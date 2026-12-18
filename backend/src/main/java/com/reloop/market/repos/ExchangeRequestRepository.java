
package com.reloop.market.repos;

import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;
import com.reloop.market.models.ExchangeRequest;

public interface ExchangeRequestRepository
        extends JpaRepository<ExchangeRequest, Long> {

    List<ExchangeRequest> findByBuyerId(Long buyerId);

    List<ExchangeRequest> findByListingId(Long listingId);

    List<ExchangeRequest> findByStatus(String status);

}
