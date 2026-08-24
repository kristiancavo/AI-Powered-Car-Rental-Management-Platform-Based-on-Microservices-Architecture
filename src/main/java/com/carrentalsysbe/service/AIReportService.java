package com.carrentalsysbe.service;

import com.carrentalsysbe.model.AIReport;
import com.carrentalsysbe.repository.AIReportRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.web.reactive.function.client.WebClient;

import java.util.List;

@Service
@RequiredArgsConstructor
public class AIReportService {

    private final AIReportRepository aiReportRepository;
    private final WebClient webClient;

    public List<AIReport> getAllReports() {
        return aiReportRepository.findAll();
    }

    public List<AIReport> getReportsByType(AIReport.ReportType reportType) {
        return aiReportRepository.findByReportTypeOrderByGeneratedAtDesc(reportType);
    }

    public AIReport getLatestReportByType(AIReport.ReportType reportType) {
        return aiReportRepository.findFirstByReportTypeOrderByGeneratedAtDesc(reportType)
                .orElseThrow(() -> new RuntimeException("No report found for type: " + reportType));
    }

    public AIReport generateDemandForecast() {
        String result = webClient
                .post()
                .uri("/predict/demand")
                .retrieve()
                .bodyToMono(String.class)
                .block();

        AIReport report = AIReport.builder()
                .reportType(AIReport.ReportType.DEMAND_FORECAST)
                .resultJson(result)
                .build();

        return aiReportRepository.save(report);
    }

    public AIReport generateProfitAnalysis() {
        String result = webClient
                .post()
                .uri("/predict/profit")
                .retrieve()
                .bodyToMono(String.class)
                .block();

        AIReport report = AIReport.builder()
                .reportType(AIReport.ReportType.PROFIT_ANALYSIS)
                .resultJson(result)
                .build();

        return aiReportRepository.save(report);
    }

    public AIReport generateFleetSuggestion() {
        String result = webClient
                .post()
                .uri("/predict/fleet")
                .retrieve()
                .bodyToMono(String.class)
                .block();

        AIReport report = AIReport.builder()
                .reportType(AIReport.ReportType.FLEET_SUGGESTION)
                .resultJson(result)
                .build();

        return aiReportRepository.save(report);
    }

    public void deleteReport(Long id) {
        AIReport report = aiReportRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Report not found with id: " + id));
        aiReportRepository.delete(report);
    }
}