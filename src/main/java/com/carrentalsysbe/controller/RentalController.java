package com.carrentalsysbe.controller;

import com.carrentalsysbe.model.Rental;
import com.carrentalsysbe.service.RentalService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/rentals")
@RequiredArgsConstructor
public class RentalController {

    private final RentalService rentalService;

    @GetMapping
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<List<Rental>> getAllRentals() {
        return ResponseEntity.ok(rentalService.getAllRentals());
    }

    @GetMapping("/{id}")
    public ResponseEntity<Rental> getRentalById(@PathVariable Long id) {
        return ResponseEntity.ok(rentalService.getRentalById(id));
    }

    @GetMapping("/customer/{customerId}")
    public ResponseEntity<List<Rental>> getRentalsByCustomer(@PathVariable Long customerId) {
        return ResponseEntity.ok(rentalService.getRentalsByCustomer(customerId));
    }

    @GetMapping("/status/{status}")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<List<Rental>> getRentalsByStatus(@PathVariable Rental.Status status) {
        return ResponseEntity.ok(rentalService.getRentalsByStatus(status));
    }

    @PostMapping("/customer/{customerId}/car/{carId}")
    public ResponseEntity<Rental> createRental(
            @PathVariable Long customerId,
            @PathVariable Long carId,
            @RequestBody Rental rental) {
        return ResponseEntity.ok(rentalService.createRental(customerId, carId, rental));
    }

    @PatchMapping("/{id}/activate")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<Rental> activateRental(@PathVariable Long id) {
        return ResponseEntity.ok(rentalService.activateRental(id));
    }

    @PatchMapping("/{id}/complete")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<Rental> completeRental(@PathVariable Long id) {
        return ResponseEntity.ok(rentalService.completeRental(id));
    }

    @PatchMapping("/{id}/cancel")
    public ResponseEntity<Rental> cancelRental(@PathVariable Long id) {
        return ResponseEntity.ok(rentalService.cancelRental(id));
    }
}
