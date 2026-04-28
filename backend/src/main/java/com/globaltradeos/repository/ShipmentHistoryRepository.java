package com.globaltradeos.repository;

import com.globaltradeos.entity.ShipmentHistory;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import java.util.List;

@Repository
public interface ShipmentHistoryRepository extends JpaRepository<ShipmentHistory, Integer> {

    List<ShipmentHistory> findByShipment_ShipmentIdOrderByUpdatedAtAsc(Integer shipmentId);
    List<ShipmentHistory> findByStatus(String status);
}
