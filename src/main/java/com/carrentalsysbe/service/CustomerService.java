package com.carrentalsysbe.service;

import com.carrentalsysbe.model.Customer;
import com.carrentalsysbe.model.User;
import com.carrentalsysbe.repository.CustomerRepository;
import com.carrentalsysbe.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
@RequiredArgsConstructor
public class CustomerService {

    private final CustomerRepository customerRepository;
    private final UserRepository userRepository;

    public List<Customer> getAllCustomers() {
        return customerRepository.findAll();
    }

    public Customer getCustomerById(Long id) {
        return customerRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Customer not found with id: " + id));
    }

    public Customer getCustomerByUserId(Long userId) {
        return customerRepository.findByUserId(userId)
                .orElseThrow(() -> new RuntimeException("Customer not found for user id: " + userId));
    }

    public Customer createCustomer(Long userId, Customer customer) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new RuntimeException("User not found with id: " + userId));

        if (customerRepository.findByUserId(userId).isPresent()) {
            throw new RuntimeException("Customer profile already exists for this user");
        }

        customer.setUser(user);
        return customerRepository.save(customer);
    }

    public Customer updateCustomer(Long id, Customer updatedCustomer) {
        Customer customer = getCustomerById(id);
        customer.setLicenseNumber(updatedCustomer.getLicenseNumber());
        customer.setAddress(updatedCustomer.getAddress());
        customer.setDateOfBirth(updatedCustomer.getDateOfBirth());
        return customerRepository.save(customer);
    }

    public void deleteCustomer(Long id) {
        Customer customer = getCustomerById(id);
        customerRepository.delete(customer);
    }
}
