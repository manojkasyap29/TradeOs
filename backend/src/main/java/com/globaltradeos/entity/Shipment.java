package com.globaltradeos.entity;

import jakarta.persistence.*;
import lombok.*;
import com.fasterxml.jackson.annotation.JsonIgnoreProperties;
import java.time.LocalDate;

@Entity
@Table(name = "shipments")
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class Shipment {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "shipment_id")
    private Integer shipmentId;

    @Column(name = "shipment_date", nullable = false)
    private LocalDate shipmentDate;

    /** Status values: Created | In Transit | At Customs | Delivered | Cancelled */
    @Column(name = "status", nullable = false, length = 20)
    private String status;

    /** Transport mode: Sea | Air | Land | Rail */
    @Column(name = "transport_mode", nullable = false, length = 20)
    private String transportMode;

    @ManyToOne(fetch = FetchType.EAGER)
    @JoinColumn(name = "exporter_id", nullable = false,
                foreignKey = @ForeignKey(name = "fk_shipment_exporter"))
    @JsonIgnoreProperties({"hibernateLazyInitializer", "handler", "password"})
    private User exporter;

    @ManyToOne(fetch = FetchType.EAGER)
    @JoinColumn(name = "importer_id", nullable = false,
                foreignKey = @ForeignKey(name = "fk_shipment_importer"))
    @JsonIgnoreProperties({"hibernateLazyInitializer", "handler", "password"})
    private User importer;

    @ManyToOne(fetch = FetchType.EAGER)
    @JoinColumn(name = "origin_port_id", nullable = false,
                foreignKey = @ForeignKey(name = "fk_shipment_origin_port"))
    @JsonIgnoreProperties({"hibernateLazyInitializer", "handler"})
    private Port originPort;

    @ManyToOne(fetch = FetchType.EAGER)
    @JoinColumn(name = "destination_port_id", nullable = false,
                foreignKey = @ForeignKey(name = "fk_shipment_dest_port"))
    @JsonIgnoreProperties({"hibernateLazyInitializer", "handler"})
    private Port destinationPort;
}
