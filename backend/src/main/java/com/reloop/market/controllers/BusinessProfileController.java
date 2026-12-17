
package com.reloop.market.controllers;

import org.springframework.web.bind.annotation.*;

import com.reloop.market.models.BusinessProfile;
import com.reloop.market.repos.BusinessProfileRepository;

@RestController
@RequestMapping("/api/business-profiles")
public class BusinessProfileController {

    private final BusinessProfileRepository businessProfileRepository;

    public BusinessProfileController(
            BusinessProfileRepository businessProfileRepository) {
        this.businessProfileRepository = businessProfileRepository;
    }

@GetMapping("/{id}")
public BusinessProfile getBusinessProfileById(@PathVariable Long id) {
    return businessProfileRepository.findById(id)
            .orElseThrow(() -> new RuntimeException("Business profile not found"));
}

}
