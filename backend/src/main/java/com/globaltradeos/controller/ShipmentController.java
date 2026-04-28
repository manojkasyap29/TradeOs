package com.globaltradeos.controller;

import com.globaltradeos.entity.Shipment;
import com.globaltradeos.service.ShipmentService;
import lombok.RequiredArgsConstructor;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import java.time.LocalDate;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/shipments")
@RequiredArgsConstructor
public class ShipmentController {

    private final ShipmentService shipmentService;

    @GetMapping
    public ResponseEntity<List<Shipment>> getAll() {
        return ResponseEntity.ok(shipmentService.findAll());
    }

    @GetMapping("/{id}")
    public ResponseEntity<Shipment> getById(@PathVariable Integer id) {
        return shipmentService.findById(id)
                .map(ResponseEntity::ok)
                .orElse(ResponseEntity.notFound().build());
    }

    @GetMapping("/status/{status}")
    public ResponseEntity<List<Shipment>> getByStatus(@PathVariable String status) {
        return ResponseEntity.ok(shipmentService.findByStatus(status));
    }

    @GetMapping("/active")
    public ResponseEntity<List<Shipment>> getActive() {
        return ResponseEntity.ok(shipmentService.findActive());
    }

    @GetMapping("/exporter/{exporterId}")
    public ResponseEntity<List<Shipment>> getByExporter(@PathVariable Integer exporterId) {
        return ResponseEntity.ok(shipmentService.findByExporter(exporterId));
    }

    @GetMapping("/importer/{importerId}")
    public ResponseEntity<List<Shipment>> getByImporter(@PathVariable Integer importerId) {
        return ResponseEntity.ok(shipmentService.findByImporter(importerId));
    }

    @GetMapping("/date-range")
    public ResponseEntity<List<Shipment>> getByDateRange(
            @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate from,
            @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate to) {
        return ResponseEntity.ok(shipmentService.findByDateRange(from, to));
    }

    @PostMapping
    public ResponseEntity<Shipment> create(@RequestBody Shipment shipment) {
        return ResponseEntity.status(HttpStatus.CREATED).body(shipmentService.save(shipment));
    }

    @PutMapping("/{id}")
    public ResponseEntity<Shipment> update(@PathVariable Integer id,
                                           @RequestBody Shipment shipment) {
        return ResponseEntity.ok(shipmentService.update(id, shipment));
    }

    @PatchMapping("/{id}/status")
    public ResponseEntity<Shipment> updateStatus(@PathVariable Integer id,
                                                  @RequestBody Map<String, String> body) {
        return ResponseEntity.ok(shipmentService.updateStatus(id, body.get("status")));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> delete(@PathVariable Integer id) {
        shipmentService.delete(id);
        return ResponseEntity.noContent().build();
    }
}
