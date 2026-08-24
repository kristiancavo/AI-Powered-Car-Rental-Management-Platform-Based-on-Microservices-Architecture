package com.carrentalsysbe.repository;

import com.carrentalsysbe.model.Rental;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface RentalRepository extends JpaRepository<Rental, Long> {
    List<Rental> findByCustomerId(Long customerId);
    List<Rental> findByCarId(Long carId);
    List<Rental> findByStatus(Rental.Status status);
    boolean existsByCarIdAndStatus(Long carId, Rental.Status status);
    long countByStatus(Rental.Status status);

    @Query("SELECT MONTH(r.startDate), COUNT(r) FROM Rental r WHERE YEAR(r.startDate) = :year GROUP BY MONTH(r.startDate) ORDER BY MONTH(r.startDate)")
    List<Object[]> countRentalsByMonth(int year);

    @Query("SELECT MONTH(r.startDate), SUM(r.totalPrice) FROM Rental r WHERE YEAR(r.startDate) = :year AND r.status = 'COMPLETED' GROUP BY MONTH(r.startDate) ORDER BY MONTH(r.startDate)")
    List<Object[]> revenueByMonth(int year);
}