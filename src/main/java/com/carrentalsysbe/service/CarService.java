package com.carrentalsysbe.service;

import com.carrentalsysbe.model.Car;
import com.carrentalsysbe.repository.CarRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
@RequiredArgsConstructor
public class CarService {

    private final CarRepository carRepository;

    public List<Car> getAllCars() {
        return carRepository.findAll();
    }

    public Car getCarById(Long id) {
        return carRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Car not found with id: " + id));
    }

    public List<Car> getAvailableCars() {
        return carRepository.findByStatus(Car.Status.AVAILABLE);
    }

    public List<Car> getCarsByCategory(Car.Category category) {
        return carRepository.findByCategory(category);
    }

    public Car createCar(Car car) {
        if (carRepository.existsByPlate(car.getPlate())) {
            throw new RuntimeException("Car with plate " + car.getPlate() + " already exists");
        }
        if (car.getStatus() == null) {
            car.setStatus(Car.Status.AVAILABLE);
        }
        return carRepository.save(car);
    }

    public Car updateCar(Long id, Car updatedCar) {
        Car car = getCarById(id);
        car.setBrand(updatedCar.getBrand());
        car.setModel(updatedCar.getModel());
        car.setYear(updatedCar.getYear());
        car.setPlate(updatedCar.getPlate());
        car.setCategory(updatedCar.getCategory());
        car.setDailyRate(updatedCar.getDailyRate());
        car.setStatus(updatedCar.getStatus());
        car.setFuelType(updatedCar.getFuelType());
        car.setSeats(updatedCar.getSeats());
        car.setColor(updatedCar.getColor());
        car.setImageUrl(updatedCar.getImageUrl());
        return carRepository.save(car);
    }

    public Car updateCarStatus(Long id, Car.Status status) {
        Car car = getCarById(id);
        car.setStatus(status);
        return carRepository.save(car);
    }

    public void deleteCar(Long id) {
        Car car = getCarById(id);
        carRepository.delete(car);
    }
}
