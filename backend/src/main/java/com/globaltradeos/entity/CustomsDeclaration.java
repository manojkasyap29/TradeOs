package com.globaltradeos.entity;

import jakarta.persistence.*;
import lombok.*;
import com.fasterxml.jackson.annotation.JsonIgnoreProperties;

@Entity
@Table(name = "customs_declaration")
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class CustomsDeclaration {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "declaration_id")
    private Integer declarationId;

    @OneToOne(fetch = FetchType.EAGER)
    @JoinColumn(name = "shipment_id", nullable = false, unique = true,
                foreignKey = @ForeignKey(name = "fk_declaration_shipment"))
    @JsonIgnoreProperties({"hibernateLazyInitializer", "handler"})
    private Shipment shipment;

    /** Clearance status: Pending | Approved | Rejected */
    @Column(name = "clearance_status", nullable = false, length = 20)
    private String clearanceStatus;
}
