package com.globaltradeos.controller;

import com.globaltradeos.entity.CustomsDeclaration;
import com.globaltradeos.service.CustomsDeclarationService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/customs-declarations")
@RequiredArgsConstructor
public class CustomsDeclarationController {

    private final CustomsDeclarationService customsDeclarationService;

    @GetMapping
    public ResponseEntity<List<CustomsDeclaration>> getAll() {
        return ResponseEntity.ok(customsDeclarationService.findAll());
    }

    @GetMapping("/{id}")
    public ResponseEntity<CustomsDeclaration> getById(@PathVariable Integer id) {
        return customsDeclarationService.findById(id)
                .map(ResponseEntity::ok)
                .orElse(ResponseEntity.notFound().build());
    }

    @GetMapping("/shipment/{shipmentId}")
    public ResponseEntity<CustomsDeclaration> getByShipment(@PathVariable Integer shipmentId) {
        return customsDeclarationService.findByShipment(shipmentId)
                .map(ResponseEntity::ok)
                .orElse(ResponseEntity.notFound().build());
    }

    @GetMapping("/status/{status}")
    public ResponseEntity<List<CustomsDeclaration>> getByStatus(@PathVariable String status) {
        return ResponseEntity.ok(customsDeclarationService.findByStatus(status));
    }

    @PostMapping
    public ResponseEntity<CustomsDeclaration> create(@RequestBody CustomsDeclaration declaration) {
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(customsDeclarationService.save(declaration));
    }

    @PutMapping("/{id}")
    public ResponseEntity<CustomsDeclaration> update(@PathVariable Integer id,
                                                     @RequestBody CustomsDeclaration declaration) {
        return ResponseEntity.ok(customsDeclarationService.update(id, declaration));
    }

    @PatchMapping("/{id}/status")
    public ResponseEntity<CustomsDeclaration> updateStatus(@PathVariable Integer id,
                                                           @RequestBody Map<String, String> body) {
        return ResponseEntity.ok(
                customsDeclarationService.updateStatus(id, body.get("clearanceStatus")));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> delete(@PathVariable Integer id) {
        customsDeclarationService.delete(id);
        return ResponseEntity.noContent().build();
    }
}
