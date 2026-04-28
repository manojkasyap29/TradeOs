package com.globaltradeos.repository;

import com.globaltradeos.entity.ShipmentItem;
import com.globaltradeos.entity.ShipmentItemId;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;
import java.math.BigDecimal;
import java.util.List;

@Repository
public interface ShipmentItemRepository extends JpaRepository<ShipmentItem, ShipmentItemId> {

    List<ShipmentItem> findById_ShipmentId(Integer shipmentId);
    List<ShipmentItem> findById_ProductId(Integer productId);
    List<ShipmentItem> findByHsCode_HsCode(String hsCode);

    @Query("SELECT si FROM ShipmentItem si WHERE si.shipment.shipmentId = :shipmentId")
    List<ShipmentItem> findByShipmentId(@Param("shipmentId") Integer shipmentId);

    @Query("SELECT SUM(si.declaredValue) FROM ShipmentItem si " +
           "WHERE si.shipment.shipmentId = :shipmentId")
    BigDecimal getTotalDeclaredValueByShipment(@Param("shipmentId") Integer shipmentId);

    @Query("SELECT SUM(si.estimatedDuty) FROM ShipmentItem si " +
           "WHERE si.shipment.shipmentId = :shipmentId")
    BigDecimal getTotalEstimatedDutyByShipment(@Param("shipmentId") Integer shipmentId);
}
