package com.carrentalsysbe.repository;

import com.carrentalsysbe.model.Car;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface CarRepository extends JpaRepository<Car, Long> {
    List<Car> findByStatus(Car.Status status);
    List<Car> findByCategory(Car.Category category);
    Optional<Car> findByPlate(String plate);
    boolean existsByPlate(String plate);
    long countByStatus(Car.Status status);
}