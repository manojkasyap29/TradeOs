package com.globaltradeos.controller;

import com.globaltradeos.dto.ShipmentItemRequest;
import com.globaltradeos.entity.ShipmentItem;
import com.globaltradeos.service.ShipmentItemService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import java.math.BigDecimal;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/shipment-items")
@RequiredArgsConstructor
public class ShipmentItemController {

    private final ShipmentItemService shipmentItemService;

    @GetMapping
    public ResponseEntity<List<ShipmentItem>> getAll() {
        return ResponseEntity.ok(shipmentItemService.findAll());
    }

    @GetMapping("/{shipmentId}/{productId}")
    public ResponseEntity<ShipmentItem> getById(@PathVariable Integer shipmentId,
                                                @PathVariable Integer productId) {
        return shipmentItemService.findById(shipmentId, productId)
                .map(ResponseEntity::ok)
                .orElse(ResponseEntity.notFound().build());
    }

    @GetMapping("/shipment/{shipmentId}")
    public ResponseEntity<List<ShipmentItem>> getByShipment(@PathVariable Integer shipmentId) {
        return ResponseEntity.ok(shipmentItemService.findByShipment(shipmentId));
    }

    @GetMapping("/shipment/{shipmentId}/total-value")
    public ResponseEntity<Map<String, BigDecimal>> getTotals(@PathVariable Integer shipmentId) {
        return ResponseEntity.ok(Map.of(
                "totalDeclaredValue", shipmentItemService.getTotalDeclaredValue(shipmentId),
                "totalEstimatedDuty", shipmentItemService.getTotalEstimatedDuty(shipmentId)
        ));
    }

    /** Preferred endpoint: accepts a flat DTO — no composite-key issues */
    @PostMapping("/create")
    public ResponseEntity<ShipmentItem> createFromDto(@RequestBody ShipmentItemRequest req) {
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(shipmentItemService.saveFromRequest(req));
    }

    @PostMapping
    public ResponseEntity<ShipmentItem> create(@RequestBody ShipmentItem item) {
        return ResponseEntity.status(HttpStatus.CREATED).body(shipmentItemService.save(item));
    }

    @PutMapping("/{shipmentId}/{productId}")
    public ResponseEntity<ShipmentItem> update(@PathVariable Integer shipmentId,
                                               @PathVariable Integer productId,
                                               @RequestBody ShipmentItem item) {
        return ResponseEntity.ok(shipmentItemService.update(shipmentId, productId, item));
    }

    @DeleteMapping("/{shipmentId}/{productId}")
    public ResponseEntity<Void> delete(@PathVariable Integer shipmentId,
                                       @PathVariable Integer productId) {
        shipmentItemService.delete(shipmentId, productId);
        return ResponseEntity.noContent().build();
    }
}
