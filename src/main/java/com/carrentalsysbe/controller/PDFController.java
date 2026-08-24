package com.carrentalsysbe.controller;

import com.carrentalsysbe.model.Payment;
import com.carrentalsysbe.model.Rental;
import com.carrentalsysbe.service.PDFService;
import com.carrentalsysbe.service.PaymentService;
import com.carrentalsysbe.service.RentalService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/pdf")
@RequiredArgsConstructor
public class PDFController {

    private final PDFService pdfService;
    private final RentalService rentalService;
    private final PaymentService paymentService;

    @GetMapping("/rental-agreement/{rentalId}")
    @PreAuthorize("hasRole('ADMIN') or hasRole('CUSTOMER')")
    public ResponseEntity<byte[]> downloadRentalAgreement(@PathVariable Long rentalId) {
        Rental rental = rentalService.getRentalById(rentalId);
        byte[] pdf = pdfService.generateRentalAgreement(rental);

        return ResponseEntity.ok()
                .header(HttpHeaders.CONTENT_DISPOSITION,
                        "attachment; filename=rental-agreement-" + rentalId + ".pdf")
                .contentType(MediaType.APPLICATION_PDF)
                .body(pdf);
    }

    @GetMapping("/invoice/{paymentId}")
    @PreAuthorize("hasRole('ADMIN') or hasRole('CUSTOMER')")
    public ResponseEntity<byte[]> downloadInvoice(@PathVariable Long paymentId) {
        Payment payment = paymentService.getPaymentById(paymentId);
        byte[] pdf = pdfService.generateInvoice(payment);

        return ResponseEntity.ok()
                .header(HttpHeaders.CONTENT_DISPOSITION,
                        "attachment; filename=invoice-" + paymentId + ".pdf")
                .contentType(MediaType.APPLICATION_PDF)
                .body(pdf);
    }
}