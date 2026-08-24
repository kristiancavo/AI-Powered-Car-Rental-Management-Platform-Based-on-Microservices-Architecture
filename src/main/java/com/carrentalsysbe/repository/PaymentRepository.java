package com.carrentalsysbe.repository;

import com.carrentalsysbe.model.Payment;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.stereotype.Repository;

import java.math.BigDecimal;
import java.util.List;
import java.util.Optional;

@Repository
public interface PaymentRepository extends JpaRepository<Payment, Long> {
    List<Payment> findByRentalId(Long rentalId);
    Optional<Payment> findByRentalIdAndStatus(Long rentalId, Payment.Status status);

    @Query("SELECT SUM(p.amount) FROM Payment p WHERE p.status = 'COMPLETED'")
    BigDecimal getTotalRevenue();

    @Query("SELECT MONTH(p.paymentDate), SUM(p.amount) FROM Payment p WHERE YEAR(p.paymentDate) = :year AND p.status = 'COMPLETED' GROUP BY MONTH(p.paymentDate) ORDER BY MONTH(p.paymentDate)")
    List<Object[]> revenueByMonth(int year);
}