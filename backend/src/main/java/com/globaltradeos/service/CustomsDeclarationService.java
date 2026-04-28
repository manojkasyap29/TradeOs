package com.globaltradeos.service;

import com.globaltradeos.entity.CustomsDeclaration;
import com.globaltradeos.repository.CustomsDeclarationRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import java.util.List;
import java.util.Optional;

@Service
@RequiredArgsConstructor
public class CustomsDeclarationService {

    private final CustomsDeclarationRepository customsDeclarationRepository;

    public List<CustomsDeclaration> findAll() {
        return customsDeclarationRepository.findAll();
    }

    public Optional<CustomsDeclaration> findById(Integer id) {
        return customsDeclarationRepository.findById(id);
    }

    public Optional<CustomsDeclaration> findByShipment(Integer shipmentId) {
        return customsDeclarationRepository.findByShipment_ShipmentId(shipmentId);
    }

    public List<CustomsDeclaration> findByStatus(String status) {
        return customsDeclarationRepository.findByClearanceStatus(status);
    }

    public CustomsDeclaration save(CustomsDeclaration declaration) {
        if (customsDeclarationRepository.existsByShipment_ShipmentId(
                declaration.getShipment().getShipmentId())) {
            throw new RuntimeException("A customs declaration already exists for shipment "
                    + declaration.getShipment().getShipmentId());
        }
        return customsDeclarationRepository.save(declaration);
    }

    public CustomsDeclaration updateStatus(Integer id, String newStatus) {
        return customsDeclarationRepository.findById(id).map(d -> {
            d.setClearanceStatus(newStatus);
            return customsDeclarationRepository.save(d);
        }).orElseThrow(() -> new RuntimeException("Declaration not found with id: " + id));
    }

    public CustomsDeclaration update(Integer id, CustomsDeclaration updated) {
        return customsDeclarationRepository.findById(id).map(d -> {
            d.setClearanceStatus(updated.getClearanceStatus());
            d.setShipment(updated.getShipment());
            return customsDeclarationRepository.save(d);
        }).orElseThrow(() -> new RuntimeException("Declaration not found with id: " + id));
    }

    public void delete(Integer id) {
        customsDeclarationRepository.deleteById(id);
    }
}
