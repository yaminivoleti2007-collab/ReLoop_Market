
package com.reloop.market.services;

import org.springframework.http.HttpStatus;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import com.reloop.market.dto.AuthResponse;
import com.reloop.market.dto.LoginRequest;
import com.reloop.market.dto.RegisterRequest;
import com.reloop.market.models.Users;
import com.reloop.market.models.BusinessProfile;
import com.reloop.market.repos.UserRepository;
import com.reloop.market.repos.BusinessProfileRepository;

@Service
public class AuthService {

    private final UserRepository userRepository;
    private final BusinessProfileRepository businessProfileRepository;
    private final PasswordEncoder passwordEncoder;
    private final JwtService jwtService;

    public AuthService(
            UserRepository userRepository,
            BusinessProfileRepository businessProfileRepository,
            PasswordEncoder passwordEncoder,
            JwtService jwtService) {

        this.userRepository = userRepository;
        this.businessProfileRepository = businessProfileRepository;
        this.passwordEncoder = passwordEncoder;
        this.jwtService = jwtService;
    }

    @Transactional
    public AuthResponse register(RegisterRequest request) {

        if (request.getName() == null || request.getName().isBlank()
                || request.getEmail() == null || request.getEmail().isBlank()
                || request.getPassword() == null
                || request.getPassword().length() < 8) {

            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Name, email and password of at least 8 characters are required");
        }

        if (!request.getEmail().matches("^[A-Za-z0-9+_.-]+@[A-Za-z0-9.-]+$")) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST, "Invalid email address");
        }

        String role = request.getRole() == null
                ? ""
                : request.getRole().trim().toUpperCase();

        if (!role.equals("SUPPLIER") && !role.equals("BUYER")) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Only SUPPLIER and BUYER registration is allowed");
        }

        if (role.equals("SUPPLIER")) {

            if (request.getOrganizationName() == null
                    || request.getOrganizationName().isBlank()
                    || request.getBusinessType() == null
                    || request.getBusinessType().isBlank()
                    || request.getServiceArea() == null
                    || request.getServiceArea().isBlank()) {

                throw new ResponseStatusException(
                        HttpStatus.BAD_REQUEST,
                        "Organization name, business type and service area are required for suppliers");
            }
        }

        String email = request.getEmail().trim().toLowerCase();

        if (userRepository.findByEmail(email).isPresent()) {
            throw new ResponseStatusException(
                    HttpStatus.CONFLICT, "Email is already registered");
        }

        Users user = new Users();
        user.setName(request.getName().trim());
        user.setEmail(email);
        user.setPasswordHash(passwordEncoder.encode(request.getPassword()));
        user.setRole(role);

        Users savedUser = userRepository.save(user);

        // Automatically create a business profile for suppliers
        if (role.equals("SUPPLIER")) {

            BusinessProfile profile = new BusinessProfile();

            profile.setUser(savedUser);
            profile.setOrganizationName(
                    request.getOrganizationName().trim());
            profile.setBusinessType(
                    request.getBusinessType().trim());
            profile.setServiceArea(
                    request.getServiceArea().trim());
            profile.setVerificationStatus("PENDING");

            businessProfileRepository.save(profile);
        }

        String token = jwtService.generateToken(
                savedUser.getEmail(), savedUser.getRole());

        return new AuthResponse(
                token,
                savedUser.getId(),
                savedUser.getName(),
                savedUser.getEmail(),
                savedUser.getRole());
    }

    public AuthResponse login(LoginRequest request) {

        if (request.getEmail() == null || request.getPassword() == null) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST, "Email and password are required");
        }

        String email = request.getEmail().trim().toLowerCase();

        Users user = userRepository.findByEmail(email)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.UNAUTHORIZED,
                        "Invalid email or password"));

        if (!passwordEncoder.matches(
                request.getPassword(), user.getPasswordHash())) {

            throw new ResponseStatusException(
                    HttpStatus.UNAUTHORIZED,
                    "Invalid email or password");
        }

        String token = jwtService.generateToken(
                user.getEmail(), user.getRole());

        return new AuthResponse(
                token,
                user.getId(),
                user.getName(),
                user.getEmail(),
                user.getRole());
    }
}
