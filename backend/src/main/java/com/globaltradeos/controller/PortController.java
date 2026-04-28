package com.globaltradeos.controller;

import com.globaltradeos.entity.Port;
import com.globaltradeos.service.PortService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import java.util.List;

@RestController
@RequestMapping("/api/ports")
@RequiredArgsConstructor
public class PortController {

    private final PortService portService;

    @GetMapping
    public ResponseEntity<List<Port>> getAll() {
        return ResponseEntity.ok(portService.findAll());
    }

    @GetMapping("/{id}")
    public ResponseEntity<Port> getById(@PathVariable Integer id) {
        return portService.findById(id)
                .map(ResponseEntity::ok)
                .orElse(ResponseEntity.notFound().build());
    }

    @GetMapping("/country/{countryId}")
    public ResponseEntity<List<Port>> getByCountry(@PathVariable Integer countryId) {
        return ResponseEntity.ok(portService.findByCountry(countryId));
    }

    @GetMapping("/transport/{type}")
    public ResponseEntity<List<Port>> getByTransportType(@PathVariable String type) {
        return ResponseEntity.ok(portService.findByTransportType(type));
    }

    @PostMapping
    public ResponseEntity<Port> create(@RequestBody Port port) {
        return ResponseEntity.status(HttpStatus.CREATED).body(portService.save(port));
    }

    @PutMapping("/{id}")
    public ResponseEntity<Port> update(@PathVariable Integer id, @RequestBody Port port) {
        return ResponseEntity.ok(portService.update(id, port));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> delete(@PathVariable Integer id) {
        portService.delete(id);
        return ResponseEntity.noContent().build();
    }
}
