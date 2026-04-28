package com.globaltradeos.entity;

import jakarta.persistence.*;
import lombok.*;
import com.fasterxml.jackson.annotation.JsonIgnoreProperties;

@Entity
@Table(name = "ports")
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class Port {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "port_id")
    private Integer portId;

    @Column(name = "port_name", nullable = false, length = 100)
    private String portName;

    /** Supported values: Sea | Air | Land | Rail */
    @Column(name = "transport_type", nullable = false, length = 20)
    private String transportType;

    @ManyToOne(fetch = FetchType.EAGER)
    @JoinColumn(name = "country_id", nullable = false,
                foreignKey = @ForeignKey(name = "fk_port_country"))
    @JsonIgnoreProperties({"hibernateLazyInitializer", "handler"})
    private Country country;
}
