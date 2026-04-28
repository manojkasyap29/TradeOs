package com.globaltradeos.service;

import com.globaltradeos.entity.Document;
import com.globaltradeos.repository.DocumentRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import java.util.List;
import java.util.Optional;

@Service
@RequiredArgsConstructor
public class DocumentService {

    private final DocumentRepository documentRepository;

    public List<Document> findAll() {
        return documentRepository.findAll();
    }

    public Optional<Document> findById(Integer id) {
        return documentRepository.findById(id);
    }

    public List<Document> findByShipment(Integer shipmentId) {
        return documentRepository.findByShipment_ShipmentId(shipmentId);
    }

    public List<Document> findByUploader(Integer userId) {
        return documentRepository.findByUploadedBy_UserId(userId);
    }

    public List<Document> findByType(String type) {
        return documentRepository.findByDocumentType(type);
    }

    public Document save(Document document) {
        return documentRepository.save(document);
    }

    public Document update(Integer id, Document updated) {
        return documentRepository.findById(id).map(d -> {
            d.setDocumentName(updated.getDocumentName());
            d.setDocumentType(updated.getDocumentType());
            d.setCloudinaryUrl(updated.getCloudinaryUrl());
            d.setUploadDate(updated.getUploadDate());
            d.setShipment(updated.getShipment());
            d.setUploadedBy(updated.getUploadedBy());
            return documentRepository.save(d);
        }).orElseThrow(() -> new RuntimeException("Document not found with id: " + id));
    }

    public void delete(Integer id) {
        documentRepository.deleteById(id);
    }
}
