package com.globaltradeos.repository;

import com.globaltradeos.entity.Shipment;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;
import java.time.LocalDate;
import java.util.List;

@Repository
public interface ShipmentRepository extends JpaRepository<Shipment, Integer> {

    List<Shipment> findByStatus(String status);
    List<Shipment> findByExporter_UserId(Integer exporterId);
    List<Shipment> findByImporter_UserId(Integer importerId);
    List<Shipment> findByTransportMode(String transportMode);
    List<Shipment> findByShipmentDateBetween(LocalDate from, LocalDate to);

    @Query("SELECT s FROM Shipment s " +
           "WHERE s.originPort.portId = :portId OR s.destinationPort.portId = :portId")
    List<Shipment> findByPort(@Param("portId") Integer portId);

    @Query("SELECT s FROM Shipment s WHERE s.status NOT IN ('Delivered', 'Cancelled')")
    List<Shipment> findActiveShipments();

    @Query("SELECT s FROM Shipment s " +
           "WHERE s.originPort.country.countryId = :countryId " +
           "   OR s.destinationPort.country.countryId = :countryId")
    List<Shipment> findByCountryInvolved(@Param("countryId") Integer countryId);
}
