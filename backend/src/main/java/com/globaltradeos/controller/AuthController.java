package com.globaltradeos.controller;

import com.globaltradeos.config.JwtUtil;
import com.globaltradeos.dto.LoginRequest;
import com.globaltradeos.dto.LoginResponse;
import com.globaltradeos.dto.RegisterRequest;
import com.globaltradeos.entity.Country;
import com.globaltradeos.entity.User;
import com.globaltradeos.repository.UserRepository;
import com.globaltradeos.service.UserService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.BadCredentialsException;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@RestController
@RequestMapping("/api/auth")
@RequiredArgsConstructor
public class AuthController {

    private final AuthenticationManager authenticationManager;
    private final UserService userService;
    private final JwtUtil jwtUtil;
    private final PasswordEncoder passwordEncoder;

    @PostMapping("/login")
    public ResponseEntity<?> login(@RequestBody LoginRequest request) {
        try {
            authenticationManager.authenticate(
                    new UsernamePasswordAuthenticationToken(request.getUsername(), request.getPassword())
            );
        } catch (BadCredentialsException e) {
            return ResponseEntity.status(401).body(Map.of("error", "Invalid username or password"));
        }

        User user = userService.findByUsername(request.getUsername())
                .orElseThrow(() -> new RuntimeException("User not found"));

        String token = jwtUtil.generateToken(user.getUsername(), user.getRole());
        return ResponseEntity.ok(new LoginResponse(token, user.getUserId(), user.getUsername(), user.getRole()));
    }

    @PostMapping("/register")
    public ResponseEntity<?> register(@RequestBody RegisterRequest request) {
        if (userService.existsByUsername(request.getUsername())) {
            return ResponseEntity.badRequest().body(Map.of("error", "Username already taken"));
        }

        Country country = null;
        if (request.getCountryId() != null) {
            country = new Country();
            country.setCountryId(request.getCountryId());
        }

        com.globaltradeos.entity.Port port = null;
        if (request.getPortId() != null) {
            port = new com.globaltradeos.entity.Port();
            port.setPortId(request.getPortId());
        }

        User newUser = User.builder()
                .username(request.getUsername())
                .password(passwordEncoder.encode(request.getPassword()))
                .role("Customer")
                .phoneNumber(request.getPhoneNumber())
                .addressStreet(request.getAddressStreet())
                .addressCity(request.getAddressCity())
                .addressState(request.getAddressState())
                .country(country)
                .port(port)
                .build();

        User saved = userService.save(newUser);
        String token = jwtUtil.generateToken(saved.getUsername(), saved.getRole());
        return ResponseEntity.ok(new LoginResponse(token, saved.getUserId(), saved.getUsername(), saved.getRole()));
    }
}
