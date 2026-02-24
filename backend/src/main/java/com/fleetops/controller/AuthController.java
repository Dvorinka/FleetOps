package com.fleetops.controller;

import com.fleetops.dto.AuthRequest;
import com.fleetops.dto.AuthResponse;
import com.fleetops.dto.UserDto;
import com.fleetops.model.User;
import com.fleetops.service.AuthService;
import com.fleetops.service.UserDetailsServiceImpl;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.HashMap;
import java.util.Map;

@RestController
@RequestMapping("/api/auth")
@CrossOrigin(origins = "http://localhost:5173")
public class AuthController {

    private final AuthService authService;
    private final UserDetailsServiceImpl userDetailsService;

    public AuthController(AuthService authService, UserDetailsServiceImpl userDetailsService) {
        this.authService = authService;
        this.userDetailsService = userDetailsService;
    }

    @PostMapping("/login")
    public ResponseEntity<AuthResponse> login(@Valid @RequestBody AuthRequest authRequest) {
        AuthResponse response = authService.login(authRequest);
        return ResponseEntity.ok(response);
    }

    @PostMapping("/register")
    public ResponseEntity<UserDto> register(@Valid @RequestBody User user) {
        User registeredUser = authService.register(user);
        return new ResponseEntity<>(UserDto.fromEntity(registeredUser), HttpStatus.CREATED);
    }

    @GetMapping("/check-users")
    public ResponseEntity<Map<String, Boolean>> checkUsers() {
        boolean hasUsers = authService.hasUsers();
        Map<String, Boolean> response = new HashMap<>();
        response.put("hasUsers", hasUsers);
        return ResponseEntity.ok(response);
    }

    @GetMapping("/me")
    public ResponseEntity<UserDto> getCurrentUser(Authentication authentication) {
        String username = authentication.getName();
        User user = userDetailsService.findByUsername(username)
            .orElseThrow(() -> new RuntimeException("User not found"));
        return ResponseEntity.ok(UserDto.fromEntity(user));
    }
}
