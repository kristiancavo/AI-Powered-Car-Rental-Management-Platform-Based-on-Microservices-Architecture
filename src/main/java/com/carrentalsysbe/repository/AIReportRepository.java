package com.carrentalsysbe.repository;



import com.carrentalsysbe.model.AIReport;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface AIReportRepository extends JpaRepository<AIReport, Long> {
    List<AIReport> findByReportTypeOrderByGeneratedAtDesc(AIReport.ReportType reportType);
    Optional<AIReport> findFirstByReportTypeOrderByGeneratedAtDesc(AIReport.ReportType reportType);
}
