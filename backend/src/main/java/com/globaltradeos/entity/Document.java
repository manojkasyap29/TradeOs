package com.globaltradeos.entity;

import jakarta.persistence.*;
import lombok.*;
import com.fasterxml.jackson.annotation.JsonIgnoreProperties;
import java.time.LocalDate;

@Entity
@Table(name = "documents")
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class Document {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "document_id")
    private Integer documentId;

    @Column(name = "document_name", nullable = false, length = 200)
    private String documentName;

    /** Type values: Invoice | Transport | Customs */
    @Column(name = "document_type", nullable = false, length = 50)
    private String documentType;

    @Column(name = "cloudinary_url", length = 500)
    private String cloudinaryUrl;

    @Column(name = "upload_date", nullable = false)
    private LocalDate uploadDate;

    @ManyToOne(fetch = FetchType.EAGER)
    @JoinColumn(name = "shipment_id", nullable = false,
                foreignKey = @ForeignKey(name = "fk_document_shipment"))
    @JsonIgnoreProperties({"hibernateLazyInitializer", "handler"})
    private Shipment shipment;

    @ManyToOne(fetch = FetchType.EAGER)
    @JoinColumn(name = "uploaded_by", nullable = false,
                foreignKey = @ForeignKey(name = "fk_document_uploader"))
    @JsonIgnoreProperties({"hibernateLazyInitializer", "handler", "password"})
    private User uploadedBy;
}
