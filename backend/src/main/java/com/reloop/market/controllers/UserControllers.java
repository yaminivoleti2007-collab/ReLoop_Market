
package com.reloop.market.controllers;

import java.util.List;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import com.reloop.market.dto.UserResponse;
import com.reloop.market.models.Users;
import com.reloop.market.services.UserService;

@RestController
@RequestMapping("/api/users")
public class UserControllers {

    private final UserService userService;

    public UserControllers(UserService userService) {
        this.userService = userService;
    }

    // Convert User entity into safe response DTO
    private UserResponse convertToResponse(Users user) {
        return new UserResponse(
                user.getId(),
                user.getName(),
                user.getEmail(),
                user.getRole()
        );
    }

    // Get all users
    @GetMapping
    public List<UserResponse> getAllUsers() {
        return userService.getAllUsers()
                .stream()
                .map(this::convertToResponse)
                .toList();
    }

    // Get user by ID
    @GetMapping("/{id}")
    public ResponseEntity<UserResponse> getUserById(
            @PathVariable Long id) {

        return userService.getUserById(id)
                .map(user -> ResponseEntity.ok(convertToResponse(user)))
                .orElseGet(() -> ResponseEntity.notFound().build());
    }
}
