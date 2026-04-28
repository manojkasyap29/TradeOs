package com.globaltradeos.repository;

import com.globaltradeos.entity.CustomsDeclaration;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import java.util.List;
import java.util.Optional;

@Repository
public interface CustomsDeclarationRepository extends JpaRepository<CustomsDeclaration, Integer> {

    Optional<CustomsDeclaration> findByShipment_ShipmentId(Integer shipmentId);
    List<CustomsDeclaration> findByClearanceStatus(String clearanceStatus);
    boolean existsByShipment_ShipmentId(Integer shipmentId);
}
