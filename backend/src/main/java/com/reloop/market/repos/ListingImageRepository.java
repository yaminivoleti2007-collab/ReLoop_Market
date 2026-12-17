
package com.reloop.market.repos;

import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;
import com.reloop.market.models.ListingImage;

public interface ListingImageRepository
        extends JpaRepository<ListingImage, Long> {

    List<ListingImage> findByListingId(Long listingId);

}
