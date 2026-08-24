package com.carrentalsysbe.controller;

import com.carrentalsysbe.model.CarLocation;
import com.carrentalsysbe.service.CarLocationService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/car-locations")
@RequiredArgsConstructor
public class CarLocationController {

    private final CarLocationService carLocationService;

    @GetMapping
    public ResponseEntity<List<CarLocation>> getAllCarLocations() {
        return ResponseEntity.ok(carLocationService.getAllCarLocations());
    }

    @GetMapping("/car/{carId}")
    public ResponseEntity<CarLocation> getCarLocationByCarId(@PathVariable Long carId) {
        return ResponseEntity.ok(carLocationService.getCarLocationByCarId(carId));
    }

    @PutMapping("/car/{carId}")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<CarLocation> setCarLocation(
            @PathVariable Long carId,
            @RequestBody CarLocation location) {
        return ResponseEntity.ok(carLocationService.setCarLocation(carId, location));
    }

    @DeleteMapping("/car/{carId}")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<Void> deleteCarLocation(@PathVariable Long carId) {
        carLocationService.deleteCarLocation(carId);
        return ResponseEntity.noContent().build();
    }
}