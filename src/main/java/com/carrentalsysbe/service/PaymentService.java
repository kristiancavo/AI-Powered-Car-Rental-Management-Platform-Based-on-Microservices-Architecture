package com.carrentalsysbe.service;

import com.carrentalsysbe.model.Payment;
import com.carrentalsysbe.model.Rental;
import com.carrentalsysbe.repository.PaymentRepository;
import com.carrentalsysbe.repository.RentalRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
@RequiredArgsConstructor
public class PaymentService {

    private final PaymentRepository paymentRepository;
    private final RentalRepository rentalRepository;
    private final EmailService emailService;

    public List<Payment> getAllPayments() {
        return paymentRepository.findAll();
    }

    public Payment getPaymentById(Long id) {
        return paymentRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Payment not found with id: " + id));
    }

    public List<Payment> getPaymentsByRental(Long rentalId) {
        return paymentRepository.findByRentalId(rentalId);
    }

    @Transactional
    public Payment createPayment(Long rentalId, Payment payment) {
        Rental rental = rentalRepository.findById(rentalId)
                .orElseThrow(() -> new RuntimeException("Rental not found with id: " + rentalId));

        payment.setRental(rental);
        payment.setStatus(Payment.Status.PENDING);
        return paymentRepository.save(payment);
    }

    @Transactional
    public Payment completePayment(Long id) {
        Payment payment = getPaymentById(id);
        payment.setStatus(Payment.Status.COMPLETED);
        Payment saved = paymentRepository.save(payment);
        emailService.sendPaymentConfirmation(saved);
        return saved;
    }

    @Transactional
    public Payment failPayment(Long id) {
        Payment payment = getPaymentById(id);
        payment.setStatus(Payment.Status.FAILED);
        return paymentRepository.save(payment);
    }

    @Transactional
    public Payment refundPayment(Long id) {
        Payment payment = getPaymentById(id);
        if (payment.getStatus() != Payment.Status.COMPLETED) {
            throw new RuntimeException("Only completed payments can be refunded");
        }
        payment.setStatus(Payment.Status.REFUNDED);
        return paymentRepository.save(payment);
    }
}