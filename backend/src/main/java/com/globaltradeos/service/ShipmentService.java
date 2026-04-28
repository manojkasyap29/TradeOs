package com.globaltradeos.service;

import com.globaltradeos.entity.CustomsDeclaration;
import com.globaltradeos.entity.Shipment;
import com.globaltradeos.entity.ShipmentHistory;
import com.globaltradeos.repository.CustomsDeclarationRepository;
import com.globaltradeos.repository.ShipmentHistoryRepository;
import com.globaltradeos.repository.ShipmentRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;

@Service
@RequiredArgsConstructor
public class ShipmentService {

    private final ShipmentRepository shipmentRepository;
    private final ShipmentHistoryRepository shipmentHistoryRepository;
    private final CustomsDeclarationRepository customsDeclarationRepository;

    public List<Shipment> findAll() {
        return shipmentRepository.findAll();
    }

    public Optional<Shipment> findById(Integer id) {
        return shipmentRepository.findById(id);
    }

    public List<Shipment> findByStatus(String status) {
        return shipmentRepository.findByStatus(status);
    }

    public List<Shipment> findByExporter(Integer exporterId) {
        return shipmentRepository.findByExporter_UserId(exporterId);
    }

    public List<Shipment> findByImporter(Integer importerId) {
        return shipmentRepository.findByImporter_UserId(importerId);
    }

    public List<Shipment> findActive() {
        return shipmentRepository.findActiveShipments();
    }

    public List<Shipment> findByDateRange(LocalDate from, LocalDate to) {
        return shipmentRepository.findByShipmentDateBetween(from, to);
    }

    @Transactional
    public Shipment save(Shipment shipment) {
        Shipment saved = shipmentRepository.save(shipment);
        // Record initial status in history
        ShipmentHistory history = ShipmentHistory.builder()
                .shipment(saved)
                .status(saved.getStatus())
                .updatedAt(LocalDateTime.now())
                .build();
        shipmentHistoryRepository.save(history);
        
        // Auto-spawn CustomsDeclaration
        CustomsDeclaration declaration = CustomsDeclaration.builder()
                .shipment(saved)
                .clearanceStatus("Pending")
                .build();
        customsDeclarationRepository.save(declaration);

        return saved;
    }

    @Transactional
    public Shipment update(Integer id, Shipment updated) {
        return shipmentRepository.findById(id).map(s -> {
            boolean statusChanged = !s.getStatus().equals(updated.getStatus());
            s.setShipmentDate(updated.getShipmentDate());
            s.setStatus(updated.getStatus());
            s.setTransportMode(updated.getTransportMode());
            s.setExporter(updated.getExporter());
            s.setImporter(updated.getImporter());
            s.setOriginPort(updated.getOriginPort());
            s.setDestinationPort(updated.getDestinationPort());
            Shipment saved = shipmentRepository.save(s);
            if (statusChanged) {
                ShipmentHistory history = ShipmentHistory.builder()
                        .shipment(saved)
                        .status(saved.getStatus())
                        .updatedAt(LocalDateTime.now())
                        .build();
                shipmentHistoryRepository.save(history);
            }
            return saved;
        }).orElseThrow(() -> new RuntimeException("Shipment not found with id: " + id));
    }

    @Transactional
    public Shipment updateStatus(Integer id, String newStatus) {
        return shipmentRepository.findById(id).map(s -> {
            s.setStatus(newStatus);
            Shipment saved = shipmentRepository.save(s);
            ShipmentHistory history = ShipmentHistory.builder()
                    .shipment(saved)
                    .status(newStatus)
                    .updatedAt(LocalDateTime.now())
                    .build();
            shipmentHistoryRepository.save(history);
            return saved;
        }).orElseThrow(() -> new RuntimeException("Shipment not found with id: " + id));
    }

    public void delete(Integer id) {
        shipmentRepository.deleteById(id);
    }
}
