
package com.reloop.market.repos;

import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;
import com.reloop.market.models.MaterialListing;

public interface MaterialListingRepository
        extends JpaRepository<MaterialListing, Long> {

    List<MaterialListing> findBySupplierId(Long supplierId);

    List<MaterialListing> findByStatus(String status);

    List<MaterialListing> findByCategory(String category);

}
