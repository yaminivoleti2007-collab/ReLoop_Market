
package com.reloop.market.repos;

import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;
import com.reloop.market.models.Users;

public interface UserRepository extends JpaRepository<Users, Long> {

    Optional<Users> findByEmail(String email);

}
