package com.carrentalsysbe.service;

import com.carrentalsysbe.model.Customer;
import com.carrentalsysbe.model.LoyaltyPoints;
import com.carrentalsysbe.repository.CustomerRepository;
import com.carrentalsysbe.repository.LoyaltyPointsRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
@RequiredArgsConstructor
public class LoyaltyPointsService {

    private final LoyaltyPointsRepository loyaltyPointsRepository;
    private final CustomerRepository customerRepository;

    public List<LoyaltyPoints> getAllLoyaltyPoints() {
        return loyaltyPointsRepository.findAll();
    }

    public LoyaltyPoints getLoyaltyPointsByCustomer(Long customerId) {
        return loyaltyPointsRepository.findByCustomerId(customerId)
                .orElseThrow(() -> new RuntimeException("Loyalty points not found for customer id: " + customerId));
    }

    public LoyaltyPoints createLoyaltyPoints(Long customerId) {
        Customer customer = customerRepository.findById(customerId)
                .orElseThrow(() -> new RuntimeException("Customer not found with id: " + customerId));

        if (loyaltyPointsRepository.findByCustomerId(customerId).isPresent()) {
            throw new RuntimeException("Loyalty points already exist for this customer");
        }

        LoyaltyPoints loyaltyPoints = LoyaltyPoints.builder()
                .customer(customer)
                .points(0)
                .totalEarned(0)
                .totalRedeemed(0)
                .build();

        return loyaltyPointsRepository.save(loyaltyPoints);
    }

    public LoyaltyPoints addPoints(Long customerId, int points) {
        LoyaltyPoints loyaltyPoints = getLoyaltyPointsByCustomer(customerId);
        loyaltyPoints.setPoints(loyaltyPoints.getPoints() + points);
        loyaltyPoints.setTotalEarned(loyaltyPoints.getTotalEarned() + points);
        return loyaltyPointsRepository.save(loyaltyPoints);
    }

    public LoyaltyPoints redeemPoints(Long customerId, int points) {
        LoyaltyPoints loyaltyPoints = getLoyaltyPointsByCustomer(customerId);
        if (loyaltyPoints.getPoints() < points) {
            throw new RuntimeException("Insufficient loyalty points");
        }
        loyaltyPoints.setPoints(loyaltyPoints.getPoints() - points);
        loyaltyPoints.setTotalRedeemed(loyaltyPoints.getTotalRedeemed() + points);
        return loyaltyPointsRepository.save(loyaltyPoints);
    }
}
