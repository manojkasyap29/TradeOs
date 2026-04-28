package com.globaltradeos.controller;

import com.globaltradeos.entity.Country;
import com.globaltradeos.service.CountryService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import java.util.List;

@RestController
@RequestMapping("/api/countries")
@RequiredArgsConstructor
public class CountryController {

    private final CountryService countryService;

    @GetMapping
    public ResponseEntity<List<Country>> getAll() {
        return ResponseEntity.ok(countryService.findAll());
    }

    @GetMapping("/{id}")
    public ResponseEntity<Country> getById(@PathVariable Integer id) {
        return countryService.findById(id)
                .map(ResponseEntity::ok)
                .orElse(ResponseEntity.notFound().build());
    }

    @GetMapping("/iso/{isoCode}")
    public ResponseEntity<Country> getByIsoCode(@PathVariable String isoCode) {
        return countryService.findByIsoCode(isoCode)
                .map(ResponseEntity::ok)
                .orElse(ResponseEntity.notFound().build());
    }

    @PostMapping
    public ResponseEntity<?> create(@RequestBody Country country) {
        try {
            if (countryService.findByIsoCode(country.getIsoCode()).isPresent()) {
                return ResponseEntity.status(HttpStatus.CONFLICT).body(java.util.Map.of("message", "ISO Code already exists."));
            }
            return ResponseEntity.status(HttpStatus.CREATED).body(countryService.save(country));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.BAD_REQUEST).body(java.util.Map.of("message", "Failed to create country: " + e.getMessage()));
        }
    }

    @PutMapping("/{id}")
    public ResponseEntity<Country> update(@PathVariable Integer id,
                                          @RequestBody Country country) {
        return ResponseEntity.ok(countryService.update(id, country));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> delete(@PathVariable Integer id) {
        countryService.delete(id);
        return ResponseEntity.noContent().build();
    }
}
