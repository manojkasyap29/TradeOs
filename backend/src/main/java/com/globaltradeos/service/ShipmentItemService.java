package com.globaltradeos.service;

import com.globaltradeos.dto.ShipmentItemRequest;
import com.globaltradeos.entity.*;
import com.globaltradeos.repository.*;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import java.math.BigDecimal;
import java.math.RoundingMode;
import java.util.List;
import java.util.Optional;

@Service
@RequiredArgsConstructor
public class ShipmentItemService {

    private final ShipmentItemRepository shipmentItemRepository;
    private final ShipmentRepository shipmentRepository;
    private final ProductRepository productRepository;
    private final HsCodeRepository hsCodeRepository;

    /** Create from a flat DTO — avoids composite-key Jackson deserialization issues */
    public ShipmentItem saveFromRequest(ShipmentItemRequest req) {
        Shipment shipment = shipmentRepository.findById(req.getShipmentId())
                .orElseThrow(() -> new RuntimeException("Shipment not found: " + req.getShipmentId()));
        Product product = productRepository.findById(req.getProductId())
                .orElseThrow(() -> new RuntimeException("Product not found: " + req.getProductId()));
        HsCode hsCode = hsCodeRepository.findById(req.getHsCode())
                .orElseThrow(() -> new RuntimeException("HS code not found: " + req.getHsCode()));

        ShipmentItemId id = new ShipmentItemId(shipment.getShipmentId(), product.getProductId());
        ShipmentItem item = new ShipmentItem();
        item.setId(id);
        item.setShipment(shipment);
        item.setProduct(product);
        item.setHsCode(hsCode);
        item.setQuantity(req.getQuantity());
        item.setDeclaredValue(req.getDeclaredValue());

        // Auto-calculate duty
        BigDecimal rate = hsCode.getDutyRate().divide(BigDecimal.valueOf(100), 4, RoundingMode.HALF_UP);
        item.setEstimatedDuty(req.getDeclaredValue().multiply(rate).setScale(2, RoundingMode.HALF_UP));

        return shipmentItemRepository.save(item);
    }

    public List<ShipmentItem> findAll() {
        return shipmentItemRepository.findAll();
    }

    public Optional<ShipmentItem> findById(Integer shipmentId, Integer productId) {
        return shipmentItemRepository.findById(new ShipmentItemId(shipmentId, productId));
    }

    public List<ShipmentItem> findByShipment(Integer shipmentId) {
        return shipmentItemRepository.findByShipmentId(shipmentId);
    }

    public List<ShipmentItem> findByProduct(Integer productId) {
        return shipmentItemRepository.findById_ProductId(productId);
    }

    /** Auto-calculates estimated_duty before saving */
    public ShipmentItem save(ShipmentItem item) {
        if (item.getHsCode() != null && item.getDeclaredValue() != null) {
            BigDecimal rate = item.getHsCode().getDutyRate()
                    .divide(BigDecimal.valueOf(100), 4, RoundingMode.HALF_UP);
            item.setEstimatedDuty(item.getDeclaredValue().multiply(rate)
                    .setScale(2, RoundingMode.HALF_UP));
        }
        return shipmentItemRepository.save(item);
    }

    public ShipmentItem update(Integer shipmentId, Integer productId, ShipmentItem updated) {
        ShipmentItemId key = new ShipmentItemId(shipmentId, productId);
        return shipmentItemRepository.findById(key).map(si -> {
            si.setHsCode(updated.getHsCode());
            si.setQuantity(updated.getQuantity());
            si.setDeclaredValue(updated.getDeclaredValue());
            // Recalculate duty
            if (si.getHsCode() != null && si.getDeclaredValue() != null) {
                BigDecimal rate = si.getHsCode().getDutyRate()
                        .divide(BigDecimal.valueOf(100), 4, RoundingMode.HALF_UP);
                si.setEstimatedDuty(si.getDeclaredValue().multiply(rate)
                        .setScale(2, RoundingMode.HALF_UP));
            }
            return shipmentItemRepository.save(si);
        }).orElseThrow(() -> new RuntimeException("ShipmentItem not found"));
    }

    public void delete(Integer shipmentId, Integer productId) {
        shipmentItemRepository.deleteById(new ShipmentItemId(shipmentId, productId));
    }

    public BigDecimal getTotalDeclaredValue(Integer shipmentId) {
        return shipmentItemRepository.getTotalDeclaredValueByShipment(shipmentId);
    }

    public BigDecimal getTotalEstimatedDuty(Integer shipmentId) {
        return shipmentItemRepository.getTotalEstimatedDutyByShipment(shipmentId);
    }
}
