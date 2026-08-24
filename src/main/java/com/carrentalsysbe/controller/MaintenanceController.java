package com.carrentalsysbe.controller;

import com.carrentalsysbe.model.Car;
import com.carrentalsysbe.service.MaintenanceService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/maintenance")
@RequiredArgsConstructor
public class MaintenanceController {

    private final MaintenanceService maintenanceService;

    @GetMapping("/needs-service")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<List<Car>> getCarsNeedingService() {
        return ResponseEntity.ok(maintenanceService.getCarsNeedingService());
    }

    @PutMapping("/cars/{carId}/kilometers")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<Car> updateKilometers(@PathVariable Long carId, @RequestParam Integer km) {
        return ResponseEntity.ok(maintenanceService.updateKilometers(carId, km));
    }

    @PutMapping("/cars/{carId}/serviced")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<Car> markServiced(@PathVariable Long carId) {
        return ResponseEntity.ok(maintenanceService.markServiced(carId));
    }

    @PostMapping("/check")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<Void> runMaintenanceCheck() {
        maintenanceService.checkMaintenanceAlerts();
        return ResponseEntity.ok().build();
    }
}