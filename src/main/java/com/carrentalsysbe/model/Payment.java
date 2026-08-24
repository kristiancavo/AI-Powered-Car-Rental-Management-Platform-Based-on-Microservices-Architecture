package com.carrentalsysbe.model;
 
import com.fasterxml.jackson.annotation.JsonIgnoreProperties;
import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;
 
import java.math.BigDecimal;
import java.time.LocalDateTime;
 
@Entity
@Table(name = "payments")
@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class Payment {
 
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
 
    @ManyToOne(fetch = FetchType.EAGER)
    @JoinColumn(name = "rental_id", nullable = false)
    @JsonIgnoreProperties({"hibernateLazyInitializer", "handler"})
    private Rental rental;
 
    @Column(nullable = false, precision = 10, scale = 2)
    private BigDecimal amount;
 
    @Column(name = "payment_date")
    private LocalDateTime paymentDate;
 
    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private Method method;
 
    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private Status status;
 
    @PrePersist
    protected void onCreate() {
        if (paymentDate == null) paymentDate = LocalDateTime.now();
        if (status == null) status = Status.PENDING;
    }
 
    public enum Method {
        CASH, CARD, BANK_TRANSFER
    }
 
    public enum Status {
        PENDING, COMPLETED, FAILED, REFUNDED
    }
}
 