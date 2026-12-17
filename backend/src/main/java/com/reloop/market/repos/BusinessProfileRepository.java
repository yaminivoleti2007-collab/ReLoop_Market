
package com.reloop.market.repos;

import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;
import com.reloop.market.models.BusinessProfile;

public interface BusinessProfileRepository
        extends JpaRepository<BusinessProfile, Long> {

    Optional<BusinessProfile> findByUserId(Long userId);

}
