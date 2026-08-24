package com.carrentalsysbe.repository;

import com.carrentalsysbe.model.DamageReport;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface DamageReportRepository extends JpaRepository<DamageReport, Long> {
    List<DamageReport> findByCarId(Long carId);
    List<DamageReport> findByRentalId(Long rentalId);
    List<DamageReport> findByStatus(DamageReport.Status status);
}
