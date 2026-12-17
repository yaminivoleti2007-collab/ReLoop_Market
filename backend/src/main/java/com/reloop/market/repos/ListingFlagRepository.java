
package com.reloop.market.repos;

import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;
import com.reloop.market.models.ListingFlag;

public interface ListingFlagRepository
        extends JpaRepository<ListingFlag, Long> {

    List<ListingFlag> findByListingId(Long listingId);

    List<ListingFlag> findByReporterId(Long reporterId);

    List<ListingFlag> findByStatus(String status);

}
