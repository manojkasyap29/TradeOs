package com.globaltradeos.service;

import com.globaltradeos.entity.ShipmentHistory;
import com.globaltradeos.repository.ShipmentHistoryRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import java.util.List;
import java.util.Optional;

@Service
@RequiredArgsConstructor
public class ShipmentHistoryService {

    private final ShipmentHistoryRepository shipmentHistoryRepository;

    public List<ShipmentHistory> findAll() {
        return shipmentHistoryRepository.findAll();
    }

    public Optional<ShipmentHistory> findById(Integer id) {
        return shipmentHistoryRepository.findById(id);
    }

    public List<ShipmentHistory> findByShipment(Integer shipmentId) {
        return shipmentHistoryRepository
                .findByShipment_ShipmentIdOrderByUpdatedAtAsc(shipmentId);
    }

    public ShipmentHistory save(ShipmentHistory history) {
        return shipmentHistoryRepository.save(history);
    }

    public void delete(Integer id) {
        shipmentHistoryRepository.deleteById(id);
    }
}
