package com.globaltradeos.entity;

import jakarta.persistence.*;
import lombok.*;
import com.fasterxml.jackson.annotation.JsonIgnore;
import com.fasterxml.jackson.annotation.JsonIgnoreProperties;

@Entity
@Table(
    name = "users",
    uniqueConstraints = @UniqueConstraint(name = "uq_username", columnNames = "username")
)
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class User {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "user_id")
    private Integer userId;

    @Column(name = "username", nullable = false, unique = true, length = 50)
    private String username;

    /** Password is never serialised in API responses */
    @com.fasterxml.jackson.annotation.JsonProperty(access = com.fasterxml.jackson.annotation.JsonProperty.Access.WRITE_ONLY)
    @Column(name = "password", nullable = false, length = 255)
    private String password;

    /**
     * Role values: 'Admin' | 'Customer' | 'Customs Agent'
     */
    @Column(name = "role", nullable = false, length = 20)
    private String role;

    @Column(name = "phone_number", length = 20)
    private String phoneNumber;

    @Column(name = "address_street", length = 200)
    private String addressStreet;

    @Column(name = "address_city", length = 100)
    private String addressCity;

    @Column(name = "address_state", length = 100)
    private String addressState;

    @ManyToOne(fetch = FetchType.EAGER)
    @JoinColumn(name = "country_id",
                foreignKey = @ForeignKey(name = "fk_user_country"))
    @JsonIgnoreProperties({"hibernateLazyInitializer", "handler"})
    private Country country;

    @ManyToOne(fetch = FetchType.EAGER)
    @JoinColumn(name = "port_id",
                foreignKey = @ForeignKey(name = "fk_user_port"))
    @JsonIgnoreProperties({"hibernateLazyInitializer", "handler"})
    private Port port;
}
