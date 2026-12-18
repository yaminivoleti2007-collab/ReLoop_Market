
package com.reloop.market.repos;
import jakarta.persistence.LockModeType;
import org.springframework.data.jpa.repository.Lock;
import org.springframework.data.repository.query.Param;
import org.springframework.data.jpa.repository.Query;
import java.math.BigDecimal;
import java.util.List;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import com.reloop.market.models.MaterialListing;

public interface MaterialListingRepository
        extends JpaRepository<MaterialListing, Long> {

    List<MaterialListing> findBySupplierId(Long supplierId);

    List<MaterialListing> findByStatus(String status);

    List<MaterialListing> findByCategory(String category);

    @Query("""
        SELECT m FROM MaterialListing m
        WHERE (:category IS NULL OR LOWER(m.category) LIKE LOWER(CONCAT('%', :category, '%')))
        AND (:location IS NULL OR LOWER(m.location) LIKE LOWER(CONCAT('%', :location, '%')))
        AND (:condition IS NULL OR LOWER(m.condition) = LOWER(:condition))
        AND (:minQuantity IS NULL OR m.quantity >= :minQuantity)
        AND (:maxQuantity IS NULL OR m.quantity <= :maxQuantity)
        AND (:status IS NULL OR UPPER(m.status) = UPPER(:status))
        """)
    Page<MaterialListing> searchListings(
            @Param("category") String category,
            @Param("location") String location,
            @Param("condition") String condition,
            @Param("minQuantity") BigDecimal minQuantity,
            @Param("maxQuantity") BigDecimal maxQuantity,
            @Param("status") String status,
            Pageable pageable
    );
    @Lock(LockModeType.PESSIMISTIC_WRITE)
    @Query("SELECT m FROM MaterialListing m WHERE m.id = :id")
    java.util.Optional<MaterialListing> findByIdForUpdate(
            @Param("id") Long id);
}
