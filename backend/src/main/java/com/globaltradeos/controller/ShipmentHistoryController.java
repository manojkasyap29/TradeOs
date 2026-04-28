package com.globaltradeos.controller;

import com.globaltradeos.entity.ShipmentHistory;
import com.globaltradeos.service.ShipmentHistoryService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import java.util.List;

@RestController
@RequestMapping("/api/shipment-history")
@RequiredArgsConstructor
public class ShipmentHistoryController {

    private final ShipmentHistoryService shipmentHistoryService;

    @GetMapping
    public ResponseEntity<List<ShipmentHistory>> getAll() {
        return ResponseEntity.ok(shipmentHistoryService.findAll());
    }

    @GetMapping("/{id}")
    public ResponseEntity<ShipmentHistory> getById(@PathVariable Integer id) {
        return shipmentHistoryService.findById(id)
                .map(ResponseEntity::ok)
                .orElse(ResponseEntity.notFound().build());
    }

    @GetMapping("/shipment/{shipmentId}")
    public ResponseEntity<List<ShipmentHistory>> getByShipment(
            @PathVariable Integer shipmentId) {
        return ResponseEntity.ok(shipmentHistoryService.findByShipment(shipmentId));
    }

    @PostMapping
    public ResponseEntity<ShipmentHistory> create(@RequestBody ShipmentHistory history) {
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(shipmentHistoryService.save(history));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> delete(@PathVariable Integer id) {
        shipmentHistoryService.delete(id);
        return ResponseEntity.noContent().build();
    }
}
