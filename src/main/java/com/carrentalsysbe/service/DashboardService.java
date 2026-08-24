package com.carrentalsysbe.service;

import com.carrentalsysbe.model.Car;
import com.carrentalsysbe.model.Rental;
import com.carrentalsysbe.repository.CarRepository;
import com.carrentalsysbe.repository.CustomerRepository;
import com.carrentalsysbe.repository.PaymentRepository;
import com.carrentalsysbe.repository.RentalRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

@Service
@RequiredArgsConstructor
public class DashboardService {

    private final RentalRepository rentalRepository;
    private final PaymentRepository paymentRepository;
    private final CarRepository carRepository;
    private final CustomerRepository customerRepository;

    public Map<String, Object> getDashboardStats() {
        Map<String, Object> stats = new HashMap<>();

        // ── KPI CARDS ─────────────────────────────────────────
        long totalCars = carRepository.count();
        long availableCars = carRepository.countByStatus(Car.Status.AVAILABLE);
        long rentedCars = carRepository.countByStatus(Car.Status.RENTED);
        long maintenanceCars = carRepository.countByStatus(Car.Status.MAINTENANCE);

        long totalCustomers = customerRepository.count();
        long totalRentals = rentalRepository.count();
        long activeRentals = rentalRepository.countByStatus(Rental.Status.ACTIVE);
        long pendingRentals = rentalRepository.countByStatus(Rental.Status.PENDING);
        long completedRentals = rentalRepository.countByStatus(Rental.Status.COMPLETED);

        BigDecimal totalRevenue = paymentRepository.getTotalRevenue();
        if (totalRevenue == null) totalRevenue = BigDecimal.ZERO;

        stats.put("totalCars", totalCars);
        stats.put("availableCars", availableCars);
        stats.put("rentedCars", rentedCars);
        stats.put("maintenanceCars", maintenanceCars);
        stats.put("totalCustomers", totalCustomers);
        stats.put("totalRentals", totalRentals);
        stats.put("activeRentals", activeRentals);
        stats.put("pendingRentals", pendingRentals);
        stats.put("completedRentals", completedRentals);
        stats.put("totalRevenue", totalRevenue);

        // ── RENTALS PER MONTH ─────────────────────────────────
        int year = LocalDate.now().getYear();
        List<Object[]> rentalsByMonth = rentalRepository.countRentalsByMonth(year);
        List<Map<String, Object>> rentalsChart = new ArrayList<>();

        String[] months = {"Jan", "Feb", "Mar", "Apr", "May", "Jun",
                "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"};

        Map<Integer, Long> rentalMap = new HashMap<>();
        for (Object[] row : rentalsByMonth) {
            rentalMap.put(((Number) row[0]).intValue(), ((Number) row[1]).longValue());
        }
        for (int i = 1; i <= 12; i++) {
            Map<String, Object> entry = new HashMap<>();
            entry.put("month", months[i - 1]);
            entry.put("rentals", rentalMap.getOrDefault(i, 0L));
            rentalsChart.add(entry);
        }
        stats.put("rentalsPerMonth", rentalsChart);

        // ── REVENUE PER MONTH ─────────────────────────────────
        List<Object[]> revenueByMonth = paymentRepository.revenueByMonth(year);
        List<Map<String, Object>> revenueChart = new ArrayList<>();

        Map<Integer, BigDecimal> revenueMap = new HashMap<>();
        for (Object[] row : revenueByMonth) {
            revenueMap.put(((Number) row[0]).intValue(), (BigDecimal) row[1]);
        }
        for (int i = 1; i <= 12; i++) {
            Map<String, Object> entry = new HashMap<>();
            entry.put("month", months[i - 1]);
            entry.put("revenue", revenueMap.getOrDefault(i, BigDecimal.ZERO));
            revenueChart.add(entry);
        }
        stats.put("revenuePerMonth", revenueChart);

        // ── FLEET STATUS BREAKDOWN ────────────────────────────
        List<Map<String, Object>> fleetStatus = new ArrayList<>();
        fleetStatus.add(Map.of("name", "Available", "value", availableCars));
        fleetStatus.add(Map.of("name", "Rented", "value", rentedCars));
        fleetStatus.add(Map.of("name", "Maintenance", "value", maintenanceCars));
        stats.put("fleetStatus", fleetStatus);

        // ── TOP CARS BY RENTALS ───────────────────────────────
        List<Car> allCars = carRepository.findAll();
        List<Map<String, Object>> topCars = new ArrayList<>();
        for (Car car : allCars) {
            long count = rentalRepository.findByCarId(car.getId()).size();
            Map<String, Object> entry = new HashMap<>();
            entry.put("car", car.getBrand() + " " + car.getModel());
            entry.put("plate", car.getPlate());
            entry.put("rentals", count);
            topCars.add(entry);
        }
        topCars.sort((a, b) -> Long.compare((Long) b.get("rentals"), (Long) a.get("rentals")));
        stats.put("topCars", topCars.stream().limit(5).toList());

        return stats;
    }
}