package com.carrentalsysbe.controller;

import com.carrentalsysbe.model.LoyaltyPoints;
import com.carrentalsysbe.service.LoyaltyPointsService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/loyalty-points")
@RequiredArgsConstructor
public class LoyaltyPointsController {

    private final LoyaltyPointsService loyaltyPointsService;

    @GetMapping
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<List<LoyaltyPoints>> getAllLoyaltyPoints() {
        return ResponseEntity.ok(loyaltyPointsService.getAllLoyaltyPoints());
    }

    @GetMapping("/customer/{customerId}")
    public ResponseEntity<LoyaltyPoints> getLoyaltyPointsByCustomer(@PathVariable Long customerId) {
        return ResponseEntity.ok(loyaltyPointsService.getLoyaltyPointsByCustomer(customerId));
    }

    @PostMapping("/customer/{customerId}")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<LoyaltyPoints> createLoyaltyPoints(@PathVariable Long customerId) {
        return ResponseEntity.ok(loyaltyPointsService.createLoyaltyPoints(customerId));
    }

    @PatchMapping("/customer/{customerId}/add")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<LoyaltyPoints> addPoints(
            @PathVariable Long customerId,
            @RequestParam int points) {
        return ResponseEntity.ok(loyaltyPointsService.addPoints(customerId, points));
    }

    @PatchMapping("/customer/{customerId}/redeem")
    public ResponseEntity<LoyaltyPoints> redeemPoints(
            @PathVariable Long customerId,
            @RequestParam int points) {
        return ResponseEntity.ok(loyaltyPointsService.redeemPoints(customerId, points));
    }
}
