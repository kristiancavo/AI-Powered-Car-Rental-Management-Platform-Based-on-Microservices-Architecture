package com.carrentalsysbe.controller;

import com.carrentalsysbe.dto.AuthRequest;
import com.carrentalsysbe.dto.AuthResponse;
import com.carrentalsysbe.dto.RegisterRequest;
import com.carrentalsysbe.service.AuthService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import java.util.Map;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/auth")
@RequiredArgsConstructor
public class AuthController {

    private final AuthService authService;

    @PostMapping("/register")
    public ResponseEntity<AuthResponse> register(@Valid @RequestBody RegisterRequest request) {
        return ResponseEntity.ok(authService.register(request));
    }

    @PostMapping("/login")
    public ResponseEntity<AuthResponse> login(@Valid @RequestBody AuthRequest request) {
        return ResponseEntity.ok(authService.login(request));
    }

    @PostMapping("/forgot-password")
public ResponseEntity<Void> forgotPassword(@RequestBody Map<String, String> request) {
    authService.forgotPassword(request.get("email"));
    return ResponseEntity.ok().build();
}

@PostMapping("/reset-password")
public ResponseEntity<Void> resetPassword(@RequestBody Map<String, String> request) {
    authService.resetPassword(request.get("token"), request.get("password"));
    return ResponseEntity.ok().build();
}
}
