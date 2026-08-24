package com.carrentalsysbe.repository;

import com.carrentalsysbe.model.CarLocation;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.Optional;

@Repository
public interface CarLocationRepository extends JpaRepository<CarLocation, Long> {
    Optional<CarLocation> findByCarId(Long carId);
}
