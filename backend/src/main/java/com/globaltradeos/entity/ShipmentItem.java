package com.globaltradeos.entity;

import jakarta.persistence.*;
import lombok.*;
import com.fasterxml.jackson.annotation.JsonIgnoreProperties;
import java.math.BigDecimal;

@Entity
@Table(name = "shipment_items")
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class ShipmentItem {

    @EmbeddedId
    private ShipmentItemId id;

    @ManyToOne(fetch = FetchType.EAGER)
    @MapsId("shipmentId")
    @JoinColumn(name = "shipment_id",
                foreignKey = @ForeignKey(name = "fk_item_shipment"))
    @JsonIgnoreProperties({"hibernateLazyInitializer", "handler",
                            "exporter", "importer", "originPort", "destinationPort"})
    private Shipment shipment;

    @ManyToOne(fetch = FetchType.EAGER)
    @MapsId("productId")
    @JoinColumn(name = "product_id",
                foreignKey = @ForeignKey(name = "fk_item_product"))
    @JsonIgnoreProperties({"hibernateLazyInitializer", "handler"})
    private Product product;

    @ManyToOne(fetch = FetchType.EAGER)
    @JoinColumn(name = "hs_code", referencedColumnName = "hs_code",
                foreignKey = @ForeignKey(name = "fk_item_hscode"))
    @JsonIgnoreProperties({"hibernateLazyInitializer", "handler"})
    private HsCode hsCode;

    @Column(name = "quantity", nullable = false)
    private Integer quantity;

    @Column(name = "declared_value", nullable = false, precision = 15, scale = 2)
    private BigDecimal declaredValue;

    /** Calculated field: declared_value × (duty_rate / 100) */
    @Column(name = "estimated_duty", precision = 15, scale = 2)
    private BigDecimal estimatedDuty;
}
