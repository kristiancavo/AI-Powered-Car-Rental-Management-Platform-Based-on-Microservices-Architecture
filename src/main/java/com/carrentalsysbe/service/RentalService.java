package com.carrentalsysbe.service;

import com.carrentalsysbe.model.Car;
import com.carrentalsysbe.model.Customer;
import com.carrentalsysbe.model.PricingRule;
import com.carrentalsysbe.model.Rental;
import com.carrentalsysbe.repository.CarRepository;
import com.carrentalsysbe.repository.CustomerRepository;
import com.carrentalsysbe.repository.PricingRuleRepository;
import com.carrentalsysbe.repository.RentalRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.DayOfWeek;
import java.time.LocalDate;
import java.time.temporal.ChronoUnit;
import java.util.List;

@Service
@RequiredArgsConstructor
public class RentalService {

    private final RentalRepository rentalRepository;
    private final CarRepository carRepository;
    private final CustomerRepository customerRepository;
    private final PricingRuleRepository pricingRuleRepository;
    private final EmailService emailService;
    

    public List<Rental> getAllRentals() {
        return rentalRepository.findAll();
    }

    public Rental getRentalById(Long id) {
        return rentalRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Rental not found with id: " + id));
    }

    public List<Rental> getRentalsByCustomer(Long customerId) {
        return rentalRepository.findByCustomerId(customerId);
    }

    public List<Rental> getRentalsByStatus(Rental.Status status) {
        return rentalRepository.findByStatus(status);
    }

    public Rental createRental(Long customerId, Long carId, Rental rental) {
        Customer customer = customerRepository.findById(customerId)
                .orElseThrow(() -> new RuntimeException("Customer not found with id: " + customerId));

        Car car = carRepository.findById(carId)
                .orElseThrow(() -> new RuntimeException("Car not found with id: " + carId));

        if (car.getStatus() != Car.Status.AVAILABLE) {
            throw new RuntimeException("Car is not available for rental");
        }

        if (rentalRepository.existsByCarIdAndStatus(carId, Rental.Status.ACTIVE)) {
            throw new RuntimeException("Car is already rented");
        }

        long days = ChronoUnit.DAYS.between(rental.getStartDate(), rental.getEndDate());
        if (days <= 0) {
            throw new RuntimeException("End date must be after start date");
        }

        BigDecimal totalPrice = car.getDailyRate().multiply(BigDecimal.valueOf(days));
        totalPrice = applyPricingRules(totalPrice, rental.getStartDate(), rental.getEndDate());

        rental.setCustomer(customer);
        rental.setCar(car);
        rental.setTotalPrice(totalPrice);
        rental.setStatus(Rental.Status.PENDING);

        Rental saved = rentalRepository.save(rental);
        emailService.sendBookingConfirmation(saved);
        return saved;
    }

    private BigDecimal applyPricingRules(BigDecimal basePrice, LocalDate startDate, LocalDate endDate) {
        List<PricingRule> activeRules = pricingRuleRepository.findByActiveTrue();
        BigDecimal finalPrice = basePrice;

        for (PricingRule rule : activeRules) {
            switch (rule.getRuleType()) {
                case WEEKEND -> {
                    boolean hasWeekend = startDate.datesUntil(endDate)
                            .anyMatch(d -> d.getDayOfWeek() == DayOfWeek.SATURDAY
                                    || d.getDayOfWeek() == DayOfWeek.SUNDAY);
                    if (hasWeekend) {
                        finalPrice = finalPrice.multiply(rule.getMultiplier());
                    }
                }
                case SEASONAL -> {
                    if (rule.getStartDate() != null && rule.getEndDate() != null) {
                        boolean overlaps = !startDate.isAfter(rule.getEndDate())
                                && !endDate.isBefore(rule.getStartDate());
                        if (overlaps) {
                            finalPrice = finalPrice.multiply(rule.getMultiplier());
                        }
                    }
                }
                case DISCOUNT -> {
                    finalPrice = finalPrice.multiply(rule.getMultiplier());
                }
                case LOYALTY -> {
                    // Handled at loyalty points redemption
                }
            }
        }

        return finalPrice.setScale(2, RoundingMode.HALF_UP);
    }

    public Rental activateRental(Long id) {
        Rental rental = getRentalById(id);
        rental.setStatus(Rental.Status.ACTIVE);
        rental.getCar().setStatus(Car.Status.RENTED);
        carRepository.save(rental.getCar());
        return rentalRepository.save(rental);
    }

    public Rental completeRental(Long id) {
        Rental rental = getRentalById(id);
        rental.setStatus(Rental.Status.COMPLETED);
        rental.getCar().setStatus(Car.Status.AVAILABLE);
        carRepository.save(rental.getCar());
        return rentalRepository.save(rental);
    }

    public Rental cancelRental(Long id) {
        Rental rental = getRentalById(id);
        if (rental.getStatus() == Rental.Status.COMPLETED) {
            throw new RuntimeException("Cannot cancel a completed rental");
        }
        rental.setStatus(Rental.Status.CANCELLED);
        rental.getCar().setStatus(Car.Status.AVAILABLE);
        carRepository.save(rental.getCar());
        return rentalRepository.save(rental);
    }
}