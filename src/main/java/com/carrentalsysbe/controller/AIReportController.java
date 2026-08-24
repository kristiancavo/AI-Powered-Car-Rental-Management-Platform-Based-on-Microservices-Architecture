package com.carrentalsysbe.controller;

import com.carrentalsysbe.model.AIReport;
import com.carrentalsysbe.service.AIReportService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/ai-reports")
@RequiredArgsConstructor
public class AIReportController {

    private final AIReportService aiReportService;

    @GetMapping
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<List<AIReport>> getAllReports() {
        return ResponseEntity.ok(aiReportService.getAllReports());
    }

    @GetMapping("/type/{reportType}")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<List<AIReport>> getReportsByType(@PathVariable AIReport.ReportType reportType) {
        return ResponseEntity.ok(aiReportService.getReportsByType(reportType));
    }

    @GetMapping("/type/{reportType}/latest")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<AIReport> getLatestReportByType(@PathVariable AIReport.ReportType reportType) {
        return ResponseEntity.ok(aiReportService.getLatestReportByType(reportType));
    }

    @PostMapping("/generate/demand-forecast")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<AIReport> generateDemandForecast() {
        return ResponseEntity.ok(aiReportService.generateDemandForecast());
    }

    @PostMapping("/generate/profit-analysis")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<AIReport> generateProfitAnalysis() {
        return ResponseEntity.ok(aiReportService.generateProfitAnalysis());
    }

    @PostMapping("/generate/fleet-suggestion")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<AIReport> generateFleetSuggestion() {
        return ResponseEntity.ok(aiReportService.generateFleetSuggestion());
    }

    @DeleteMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<Void> deleteReport(@PathVariable Long id) {
        aiReportService.deleteReport(id);
        return ResponseEntity.noContent().build();
    }
}
