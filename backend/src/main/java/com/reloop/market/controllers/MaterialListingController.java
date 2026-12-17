
package com.reloop.market.controllers;
import com.reloop.market.dto.MaterialListingRequest;
import com.reloop.market.dto.MaterialListingResponse;
import com.reloop.market.models.Users;

import java.math.BigDecimal;
import org.springframework.http.HttpStatus;
import java.util.List;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import com.reloop.market.models.MaterialListing;
import com.reloop.market.repos.MaterialListingRepository;

@RestController
@RequestMapping("/api/listings")
public class MaterialListingController {

    private final MaterialListingRepository materialListingRepository;

    public MaterialListingController(
            MaterialListingRepository materialListingRepository) {
        this.materialListingRepository = materialListingRepository;
    }

@GetMapping
public List<MaterialListing> getAllListings() {
    return materialListingRepository.findAll();
}

@GetMapping("/{id}")
public ResponseEntity<MaterialListing> getListingById(
        @PathVariable Long id) {

    return materialListingRepository.findById(id)
            .map(ResponseEntity::ok)
            .orElseGet(() -> ResponseEntity.notFound().build());
}

@GetMapping("/category/{category}")
public List<MaterialListing> getListingsByCategory(
        @PathVariable String category) {

    return materialListingRepository.findByCategory(category);
}

@GetMapping("/supplier/{supplierId}")
public List<MaterialListing> getListingsBySupplier(
        @PathVariable Long supplierId) {

    return materialListingRepository.findBySupplierId(supplierId);
}

@GetMapping("/status/{status}")
public List<MaterialListing> getListingsByStatus(
        @PathVariable String status) {

    return materialListingRepository.findByStatus(status);
}

@PostMapping
public ResponseEntity<MaterialListingResponse> createListing(
        @RequestBody MaterialListingRequest request) {

    Users supplier = new Users();
    supplier.setId(request.getSupplierId());

    MaterialListing listing = new MaterialListing();
    listing.setSupplier(supplier);
    listing.setCategory(request.getCategory());
    listing.setDescription(request.getDescription());
    listing.setComposition(request.getComposition());
    listing.setDimensions(request.getDimensions());
    listing.setQuantity(request.getQuantity());
    listing.setUnit(request.getUnit());
    listing.setConditionGrade(request.getConditionGrade());
    listing.setLocation(request.getLocation());
    listing.setStatus("ACTIVE");

    MaterialListing savedListing =
            materialListingRepository.save(listing);

    MaterialListingResponse response = new MaterialListingResponse(
            savedListing.getId(),
            savedListing.getSupplier().getId(),
            savedListing.getCategory(),
            savedListing.getDescription(),
            savedListing.getComposition(),
            savedListing.getDimensions(),
            savedListing.getQuantity(),
            savedListing.getUnit(),
            savedListing.getConditionGrade(),
            savedListing.getLocation(),
            savedListing.getStatus(),
            savedListing.getCreatedAt()
    );

    return ResponseEntity.status(HttpStatus.CREATED).body(response);
}

@PutMapping("/{id}")
public ResponseEntity<MaterialListingResponse> updateListing(
        @PathVariable Long id,
        @RequestBody MaterialListingRequest request) {

    return materialListingRepository.findById(id)
            .map(listing -> {

                listing.setCategory(request.getCategory());
                listing.setDescription(request.getDescription());
                listing.setComposition(request.getComposition());
                listing.setDimensions(request.getDimensions());
                listing.setQuantity(request.getQuantity());
                listing.setUnit(request.getUnit());
                listing.setConditionGrade(request.getConditionGrade());
                listing.setLocation(request.getLocation());

                MaterialListing updatedListing =
                        materialListingRepository.save(listing);

                MaterialListingResponse response =
                        new MaterialListingResponse(
                            updatedListing.getId(),
                            updatedListing.getSupplier().getId(),
                            updatedListing.getCategory(),
                            updatedListing.getDescription(),
                            updatedListing.getComposition(),
                            updatedListing.getDimensions(),
                            updatedListing.getQuantity(),
                            updatedListing.getUnit(),
                            updatedListing.getConditionGrade(),
                            updatedListing.getLocation(),
                            updatedListing.getStatus(),
                            updatedListing.getCreatedAt()
                        );

                return ResponseEntity.ok(response);
            })
            .orElseGet(() -> ResponseEntity.notFound().build());
}

@DeleteMapping("/{id}")
public ResponseEntity<Void> deleteListing(@PathVariable Long id) {

    if (!materialListingRepository.existsById(id)) {
        return ResponseEntity.notFound().build();
    }

    materialListingRepository.deleteById(id);

    return ResponseEntity.noContent().build();
}


}
