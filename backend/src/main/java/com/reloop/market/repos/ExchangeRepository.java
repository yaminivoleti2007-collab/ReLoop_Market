
package com.reloop.market.repos;
import java.util.Map;
import java.math.BigDecimal;
import java.util.List;
import java.util.Optional;
import com.reloop.market.dto.CategoryReuseResponse;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import com.reloop.market.models.Exchange;

public interface ExchangeRepository
        extends JpaRepository<Exchange, Long> {

    Optional<Exchange> findByRequestId(Long requestId);

    List<Exchange> findByStatus(String status);
    @Query("""
    	    SELECT new com.reloop.market.dto.CategoryReuseResponse(
    	        e.request.listing.category,
    	        SUM(e.agreedQty)
    	    )
    	    FROM Exchange e
    	    WHERE UPPER(e.status) = 'COMPLETED'
    	    GROUP BY e.request.listing.category
    	    """)
    	List<CategoryReuseResponse> getReusedQuantityByCategory();

    @Query("""
        SELECT COALESCE(SUM(e.agreedQty), 0)
        FROM Exchange e
        WHERE UPPER(e.status) = 'COMPLETED'
        """)
    BigDecimal getTotalReusedQuantity();

    @Query("""
        SELECT COUNT(e)
        FROM Exchange e
        WHERE UPPER(e.status) = 'COMPLETED'
        """)
    Long countCompletedExchanges();
    

}
