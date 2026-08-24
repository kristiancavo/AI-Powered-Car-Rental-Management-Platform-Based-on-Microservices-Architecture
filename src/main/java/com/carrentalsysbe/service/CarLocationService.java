package com.carrentalsysbe.service;

import com.carrentalsysbe.model.Car;
import com.carrentalsysbe.model.CarLocation;
import com.carrentalsysbe.model.Notification;
import com.carrentalsysbe.model.User;
import com.carrentalsysbe.repository.CarLocationRepository;
import com.carrentalsysbe.repository.CarRepository;
import com.carrentalsysbe.repository.NotificationRepository;
import com.carrentalsysbe.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
@RequiredArgsConstructor
public class CarLocationService {

    private final CarLocationRepository carLocationRepository;
    private final CarRepository carRepository;
    private final NotificationRepository notificationRepository;
    private final UserRepository userRepository;

    private static final double ALBANIA_LAT_MIN = 39.6;
    private static final double ALBANIA_LAT_MAX = 42.7;
    private static final double ALBANIA_LNG_MIN = 19.2;
    private static final double ALBANIA_LNG_MAX = 21.1;

    public List<CarLocation> getAllCarLocations() {
        return carLocationRepository.findAll();
    }

    public CarLocation getCarLocationByCarId(Long carId) {
        return carLocationRepository.findByCarId(carId)
                .orElseThrow(() -> new RuntimeException("Location not found for car id: " + carId));
    }

    public CarLocation setCarLocation(Long carId, CarLocation location) {
        Car car = carRepository.findById(carId)
                .orElseThrow(() -> new RuntimeException("Car not found with id: " + carId));

        CarLocation carLocation = carLocationRepository.findByCarId(carId)
                .orElse(CarLocation.builder().car(car).build());

        carLocation.setLatitude(location.getLatitude());
        carLocation.setLongitude(location.getLongitude());
        carLocation.setAddress(location.getAddress());

        CarLocation saved = carLocationRepository.save(carLocation);

      
        checkGeofence(car, location.getLatitude(), location.getLongitude());

        return saved;
    }

    public void deleteCarLocation(Long carId) {
        CarLocation location = getCarLocationByCarId(carId);
        carLocationRepository.delete(location);
    }

    private void checkGeofence(Car car, Double lat, Double lng) {
        boolean insideAlbania = lat >= ALBANIA_LAT_MIN && lat <= ALBANIA_LAT_MAX
                && lng >= ALBANIA_LNG_MIN && lng <= ALBANIA_LNG_MAX;

        if (!insideAlbania) {
            String message = "THEFT ALERT: " + car.getBrand() + " " + car.getModel()
                    + " (" + car.getPlate() + ") has left Albania! "
                    + "Last known location: [" + lat + ", " + lng + "]";

            boolean exists = notificationRepository.existsByMessage(message);
            if (!exists) {
                List<User> admins = userRepository.findByRole(User.Role.ADMIN);
                for (User admin : admins) {
                    Notification notification = Notification.builder()
                            .user(admin)
                            .title("🚨 THEFT ALERT — Vehicle Outside Albania")
                            .message(message)
                            .type(Notification.Type.SYSTEM)
                            .read(false)
                            .build();
                    notificationRepository.save(notification);
                }
            }
        }
    }

    public boolean isInsideAlbania(Double lat, Double lng) {
        return lat >= ALBANIA_LAT_MIN && lat <= ALBANIA_LAT_MAX
                && lng >= ALBANIA_LNG_MIN && lng <= ALBANIA_LNG_MAX;
    }
}
