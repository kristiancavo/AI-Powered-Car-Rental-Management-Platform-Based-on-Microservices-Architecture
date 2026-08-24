package com.carrentalsysbe.model;

import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.math.BigDecimal;

@Entity
@Table(name = "cars")
@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class Car {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false)
    private String brand;

    @Column(nullable = false)
    private String model;

    @Column(nullable = false)
    private Integer year;

    @Column(nullable = false, unique = true)
    private String plate;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private Category category;

    @Column(name = "daily_rate", nullable = false, precision = 10, scale = 2)
    private BigDecimal dailyRate;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private Status status;

    @Column(name = "fuel_type")
    private String fuelType;

    private Integer seats;

    private String color;

    @Column(name = "image_url")
    private String imageUrl;

    @Column(name = "current_km", nullable = false)
    private Integer currentKm = 0;

    @Column(name = "last_service_km", nullable = false)
    private Integer lastServiceKm = 0;

    public enum Category {
        ECONOMY, STANDARD, SUV, LUXURY, VAN
    }

    public enum Status {
        AVAILABLE, RENTED, MAINTENANCE
    }
}