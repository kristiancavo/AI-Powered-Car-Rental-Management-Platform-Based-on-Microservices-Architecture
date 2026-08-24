package com.carrentalsysbe.controller;

import com.carrentalsysbe.model.DamageReport;
import com.carrentalsysbe.service.DamageReportService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/damage-reports")
@RequiredArgsConstructor
public class DamageReportController {

    private final DamageReportService damageReportService;

    @GetMapping
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<List<DamageReport>> getAllDamageReports() {
        return ResponseEntity.ok(damageReportService.getAllDamageReports());
    }

    @GetMapping("/{id}")
    public ResponseEntity<DamageReport> getDamageReportById(@PathVariable Long id) {
        return ResponseEntity.ok(damageReportService.getDamageReportById(id));
    }

    @GetMapping("/rental/{rentalId}")
    public ResponseEntity<List<DamageReport>> getDamageReportsByRental(@PathVariable Long rentalId) {
        return ResponseEntity.ok(damageReportService.getDamageReportsByRental(rentalId));
    }

    @GetMapping("/car/{carId}")
    public ResponseEntity<List<DamageReport>> getDamageReportsByCar(@PathVariable Long carId) {
        return ResponseEntity.ok(damageReportService.getDamageReportsByCar(carId));
    }

    @GetMapping("/status/{status}")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<List<DamageReport>> getDamageReportsByStatus(@PathVariable DamageReport.Status status) {
        return ResponseEntity.ok(damageReportService.getDamageReportsByStatus(status));
    }

    @PostMapping("/rental/{rentalId}/car/{carId}")
    public ResponseEntity<DamageReport> createDamageReport(
            @PathVariable Long rentalId,
            @PathVariable Long carId,
            @RequestBody DamageReport report) {
        return ResponseEntity.ok(damageReportService.createDamageReport(rentalId, carId, report));
    }

    @PatchMapping("/{id}/status")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<DamageReport> updateStatus(
            @PathVariable Long id,
            @RequestParam DamageReport.Status status) {
        return ResponseEntity.ok(damageReportService.updateStatus(id, status));
    }

    @DeleteMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<Void> deleteDamageReport(@PathVariable Long id) {
        damageReportService.deleteDamageReport(id);
        return ResponseEntity.noContent().build();
    }
}