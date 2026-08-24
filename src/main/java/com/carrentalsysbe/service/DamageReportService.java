package com.carrentalsysbe.service;

import com.carrentalsysbe.model.Car;
import com.carrentalsysbe.model.DamageReport;
import com.carrentalsysbe.model.Rental;
import com.carrentalsysbe.repository.CarRepository;
import com.carrentalsysbe.repository.DamageReportRepository;
import com.carrentalsysbe.repository.RentalRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
@RequiredArgsConstructor
public class DamageReportService {

    private final DamageReportRepository damageReportRepository;
    private final RentalRepository rentalRepository;
    private final CarRepository carRepository;

    public List<DamageReport> getAllDamageReports() {
        return damageReportRepository.findAll();
    }

    public DamageReport getDamageReportById(Long id) {
        return damageReportRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Damage report not found with id: " + id));
    }

    public List<DamageReport> getDamageReportsByRental(Long rentalId) {
        return damageReportRepository.findByRentalId(rentalId);
    }

    public List<DamageReport> getDamageReportsByCar(Long carId) {
        return damageReportRepository.findByCarId(carId);
    }

    public List<DamageReport> getDamageReportsByStatus(DamageReport.Status status) {
        return damageReportRepository.findByStatus(status);
    }

    public DamageReport createDamageReport(Long rentalId, Long carId, DamageReport report) {
        Rental rental = rentalRepository.findById(rentalId)
                .orElseThrow(() -> new RuntimeException("Rental not found with id: " + rentalId));

        Car car = carRepository.findById(carId)
                .orElseThrow(() -> new RuntimeException("Car not found with id: " + carId));

        report.setRental(rental);
        report.setCar(car);
        report.setStatus(DamageReport.Status.REPORTED);

        car.setStatus(Car.Status.MAINTENANCE);
        carRepository.save(car);

        return damageReportRepository.save(report);
    }

    public DamageReport updateStatus(Long id, DamageReport.Status status) {
        DamageReport report = getDamageReportById(id);
        report.setStatus(status);

        if (status == DamageReport.Status.RESOLVED) {
            report.getCar().setStatus(Car.Status.AVAILABLE);
            carRepository.save(report.getCar());
        }

        return damageReportRepository.save(report);
    }

    public void deleteDamageReport(Long id) {
        DamageReport report = getDamageReportById(id);
        damageReportRepository.delete(report);
    }
}
