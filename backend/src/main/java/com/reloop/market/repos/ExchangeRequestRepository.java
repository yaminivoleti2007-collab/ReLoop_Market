
package com.reloop.market.repos;

import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;
import com.reloop.market.models.ExchangeRequest;
import org.springframework.data.jpa.repository.Query;

public interface ExchangeRequestRepository
        extends JpaRepository<ExchangeRequest, Long> {
	List<ExchangeRequest> findByListing_Supplier_Id(Long supplierId);
    List<ExchangeRequest> findByBuyerId(Long buyerId);

    @Query("SELECT e FROM ExchangeRequest e WHERE e.listing.id = :listingId")
	List<ExchangeRequest> findByListingId(Long listingId);

    @Query("SELECT e FROM ExchangeRequest e WHERE e.status = :status")
	List<ExchangeRequest> findByStatus(String status);

}
