package com.globaltradeos.entity;

import jakarta.persistence.Column;
import jakarta.persistence.Embeddable;
import lombok.*;
import java.io.Serializable;

@Embeddable
@Data
@NoArgsConstructor
@AllArgsConstructor
@EqualsAndHashCode
public class ShipmentItemId implements Serializable {

    @Column(name = "shipment_id")
    private Integer shipmentId;

    @Column(name = "product_id")
    private Integer productId;
}
