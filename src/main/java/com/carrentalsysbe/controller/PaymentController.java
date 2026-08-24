package com.carrentalsysbe.controller;

import com.carrentalsysbe.model.Payment;
import com.carrentalsysbe.service.PaymentService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/payments")
@RequiredArgsConstructor
public class PaymentController {

    private final PaymentService paymentService;

    @GetMapping
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<List<Payment>> getAllPayments() {
        return ResponseEntity.ok(paymentService.getAllPayments());
    }

    @GetMapping("/{id}")
    public ResponseEntity<Payment> getPaymentById(@PathVariable Long id) {
        return ResponseEntity.ok(paymentService.getPaymentById(id));
    }

    @GetMapping("/rental/{rentalId}")
    public ResponseEntity<List<Payment>> getPaymentsByRental(@PathVariable Long rentalId) {
        return ResponseEntity.ok(paymentService.getPaymentsByRental(rentalId));
    }

    @PostMapping("/rental/{rentalId}")
    public ResponseEntity<Payment> createPayment(
            @PathVariable Long rentalId,
            @RequestBody Payment payment) {
        return ResponseEntity.ok(paymentService.createPayment(rentalId, payment));
    }

    @PostMapping("/{id}/simulate")
    public ResponseEntity<Map<String, Object>> simulatePayment(
            @PathVariable Long id,
            @RequestBody Map<String, String> cardDetails) {

        String cardNumber = cardDetails.get("cardNumber");
        String expiry = cardDetails.get("expiry");
        String cvv = cardDetails.get("cvv");
        

        
        if (cardNumber == null || cardNumber.replaceAll("\\s", "").length() != 16) {
            return ResponseEntity.badRequest().body(Map.of(
                "success", false,
                "message", "Invalid card number"
            ));
        }
        if (expiry == null || !expiry.matches("\\d{2}/\\d{2}")) {
            return ResponseEntity.badRequest().body(Map.of(
                "success", false,
                "message", "Invalid expiry date"
            ));
        }
        if (cvv == null || cvv.length() < 3) {
            return ResponseEntity.badRequest().body(Map.of(
                "success", false,
                "message", "Invalid CVV"
            ));
        }

        
        if (cardNumber.replaceAll("\\s", "").endsWith("0000")) {
            return ResponseEntity.ok(Map.of(
                "success", false,
                "message", "Card declined. Please use a different card."
            ));
        }

        Payment completed = paymentService.completePayment(id);
        return ResponseEntity.ok(Map.of(
            "success", true,
            "message", "Payment successful!",
            "payment", completed
        ));
    }

    @PatchMapping("/{id}/complete")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<Payment> completePayment(@PathVariable Long id) {
        return ResponseEntity.ok(paymentService.completePayment(id));
    }

    @PatchMapping("/{id}/fail")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<Payment> failPayment(@PathVariable Long id) {
        return ResponseEntity.ok(paymentService.failPayment(id));
    }

    @PatchMapping("/{id}/refund")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<Payment> refundPayment(@PathVariable Long id) {
        return ResponseEntity.ok(paymentService.refundPayment(id));
    }
}
