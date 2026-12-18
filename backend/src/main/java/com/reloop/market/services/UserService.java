
package com.reloop.market.services;

import java.util.List;
import java.util.Optional;

import org.springframework.stereotype.Service;

import com.reloop.market.models.Users;
import com.reloop.market.repos.UserRepository;

@Service
public class UserService {

    private final UserRepository userRepository;

    public UserService(UserRepository userRepository) {
        this.userRepository = userRepository;
    }

    // Get all users
    public List<Users> getAllUsers() {
        return userRepository.findAll();
    }

    // Get user by ID
    public Optional<Users> getUserById(Long id) {
        return userRepository.findById(id);
    }
}
