package com.globaltradeos.service;

import com.globaltradeos.entity.User;
import com.globaltradeos.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import java.util.List;
import java.util.Optional;

@Service
@RequiredArgsConstructor
public class UserService {

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;

    public List<User> findAll() {
        return userRepository.findAll();
    }

    public Optional<User> findById(Integer id) {
        return userRepository.findById(id);
    }

    public Optional<User> findByUsername(String username) {
        return userRepository.findByUsername(username);
    }

    public boolean existsByUsername(String username) {
        return userRepository.existsByUsername(username);
    }

    public List<User> findByRole(String role) {
        return userRepository.findByRole(role);
    }

    public List<User> findByCountry(Integer countryId) {
        return userRepository.findByCountry_CountryId(countryId);
    }

    public User save(User user) {
        return userRepository.save(user);
    }

    public User update(Integer id, User updated) {
        return userRepository.findById(id).map(u -> {
            u.setUsername(updated.getUsername());
            u.setRole(updated.getRole());
            u.setPhoneNumber(updated.getPhoneNumber());
            u.setAddressStreet(updated.getAddressStreet());
            u.setAddressCity(updated.getAddressCity());
            u.setAddressState(updated.getAddressState());
            u.setCountry(updated.getCountry());
            u.setPort(updated.getPort());
            if (updated.getPassword() != null && !updated.getPassword().isBlank()) {
                u.setPassword(passwordEncoder.encode(updated.getPassword()));
            }
            return userRepository.save(u);
        }).orElseThrow(() -> new RuntimeException("User not found with id: " + id));
    }

    public void delete(Integer id) {
        userRepository.deleteById(id);
    }

    public String encodePassword(String rawPassword) {
        return passwordEncoder.encode(rawPassword);
    }
}
