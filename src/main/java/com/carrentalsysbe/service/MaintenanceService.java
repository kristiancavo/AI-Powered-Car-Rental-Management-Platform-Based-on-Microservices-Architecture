package com.carrentalsysbe.service;
 
import com.carrentalsysbe.model.Car;
import com.carrentalsysbe.model.Notification;
import com.carrentalsysbe.model.User;
import com.carrentalsysbe.repository.CarRepository;
import com.carrentalsysbe.repository.NotificationRepository;
import com.carrentalsysbe.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Service;
 
import java.util.ArrayList;
import java.util.List;
 
@Service
@RequiredArgsConstructor
public class MaintenanceService {
 
    private static final int SERVICE_INTERVAL_KM = 10000;
    private static final int WARNING_THRESHOLD_KM = 500;
 
    private final CarRepository carRepository;
    private final NotificationRepository notificationRepository;
    private final UserRepository userRepository;
 
    @Scheduled(cron = "0 0 8 * * *")
    public void checkMaintenanceAlerts() {
        List<Car> cars = carRepository.findAll();
        List<User> admins = userRepository.findByRole(User.Role.ADMIN);
 
        for (Car car : cars) {
            int kmSinceService = car.getCurrentKm() - car.getLastServiceKm();
            int kmUntilService = SERVICE_INTERVAL_KM - kmSinceService;
 
            if (kmUntilService <= 0) {
                String message = car.getBrand() + " " + car.getModel()
                        + " (" + car.getPlate() + ") is overdue for service by "
                        + Math.abs(kmUntilService) + " km!";
                sendToAdmins(admins, "OVERDUE: Service Required", message);
 
                if (car.getStatus() == Car.Status.AVAILABLE) {
                    car.setStatus(Car.Status.MAINTENANCE);
                    carRepository.save(car);
                }
 
            } else if (kmUntilService <= WARNING_THRESHOLD_KM) {
                String message = car.getBrand() + " " + car.getModel()
                        + " (" + car.getPlate() + ") needs service in "
                        + kmUntilService + " km.";
                sendToAdmins(admins, "WARNING: Service Approaching", message);
            }
        }
    }
 
    public Car updateKilometers(Long carId, Integer newKm) {
        Car car = carRepository.findById(carId)
                .orElseThrow(() -> new RuntimeException("Car not found with id: " + carId));
        car.setCurrentKm(newKm);
        return carRepository.save(car);
    }
 
    public Car markServiced(Long carId) {
        Car car = carRepository.findById(carId)
                .orElseThrow(() -> new RuntimeException("Car not found with id: " + carId));
        car.setLastServiceKm(car.getCurrentKm());
        car.setStatus(Car.Status.AVAILABLE);
        return carRepository.save(car);
    }
 
    public List<Car> getCarsNeedingService() {
        List<Car> cars = carRepository.findAll();
        List<Car> needsService = new ArrayList<>();
        for (Car car : cars) {
            int kmSinceService = car.getCurrentKm() - car.getLastServiceKm();
            if (kmSinceService >= SERVICE_INTERVAL_KM - WARNING_THRESHOLD_KM) {
                needsService.add(car);
            }
        }
        return needsService;
    }
 
    private void sendToAdmins(List<User> admins, String title, String message) {
        boolean exists = notificationRepository.existsByMessage(message);
        if (!exists) {
            for (User admin : admins) {
                Notification notification = Notification.builder()
                        .user(admin)
                        .title(title)
                        .message(message)
                        .type(Notification.Type.SYSTEM)
                        .read(false)
                        .build();
                notificationRepository.save(notification);
            }
        }
    }
}