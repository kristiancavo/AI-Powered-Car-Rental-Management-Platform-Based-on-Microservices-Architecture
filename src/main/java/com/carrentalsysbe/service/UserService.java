package com.carrentalsysbe.service;

import com.carrentalsysbe.dto.UserResponseDTO;
import com.carrentalsysbe.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class UserService {

    private final UserRepository userRepository;

    public List<UserResponseDTO> getAllUsers() {
        return userRepository.findAll()
                .stream()
                .map(UserResponseDTO::fromUser)
                .collect(Collectors.toList());
    }

    public UserResponseDTO getUserById(Long id) {
        return userRepository.findById(id)
                .map(UserResponseDTO::fromUser)
                .orElseThrow(() -> new RuntimeException("User not found with id: " + id));
    }
}