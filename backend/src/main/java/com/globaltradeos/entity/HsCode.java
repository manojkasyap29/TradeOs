package com.globaltradeos.entity;

import jakarta.persistence.*;
import lombok.*;
import java.math.BigDecimal;

@Entity
@Table(name = "hs_codes")
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class HsCode {

    /** Harmonized System code, e.g. 8481.80 */
    @Id
    @Column(name = "hs_code", length = 20)
    private String hsCode;

    @Column(name = "description", nullable = false, columnDefinition = "TEXT")
    private String description;

    /** Duty rate as a percentage, e.g. 12.50 means 12.50% */
    @Column(name = "duty_rate", nullable = false, precision = 5, scale = 2)
    private BigDecimal dutyRate;
}
