package com.carrentalsysbe;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.scheduling.annotation.EnableScheduling;

@EnableScheduling
@SpringBootApplication
public class CarRentalSysBeApplication {

	public static void main(String[] args) {
		SpringApplication.run(CarRentalSysBeApplication.class, args);
	}

}
