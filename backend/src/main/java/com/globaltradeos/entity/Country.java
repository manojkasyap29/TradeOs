package com.globaltradeos.entity;

import jakarta.persistence.*;
import lombok.*;

@Entity
@Table(
    name = "countries",
    uniqueConstraints = {
        @UniqueConstraint(name = "uq_country_name", columnNames = "country_name"),
        @UniqueConstraint(name = "uq_iso_code",     columnNames = "iso_code")
    }
)
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class Country {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "country_id")
    private Integer countryId;

    @Column(name = "country_name", nullable = false, unique = true, length = 100)
    private String countryName;

    @Column(name = "iso_code", nullable = false, unique = true, length = 2)
    private String isoCode;
}
