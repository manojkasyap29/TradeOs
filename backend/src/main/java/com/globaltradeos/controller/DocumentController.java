package com.globaltradeos.controller;

import com.globaltradeos.entity.Document;
import com.globaltradeos.service.DocumentService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import java.util.List;

@RestController
@RequestMapping("/api/documents")
@RequiredArgsConstructor
public class DocumentController {

    private final DocumentService documentService;

    @GetMapping
    public ResponseEntity<List<Document>> getAll() {
        return ResponseEntity.ok(documentService.findAll());
    }

    @GetMapping("/{id}")
    public ResponseEntity<Document> getById(@PathVariable Integer id) {
        return documentService.findById(id)
                .map(ResponseEntity::ok)
                .orElse(ResponseEntity.notFound().build());
    }

    @GetMapping("/shipment/{shipmentId}")
    public ResponseEntity<List<Document>> getByShipment(@PathVariable Integer shipmentId) {
        return ResponseEntity.ok(documentService.findByShipment(shipmentId));
    }

    @GetMapping("/uploader/{userId}")
    public ResponseEntity<List<Document>> getByUploader(@PathVariable Integer userId) {
        return ResponseEntity.ok(documentService.findByUploader(userId));
    }

    @GetMapping("/type/{type}")
    public ResponseEntity<List<Document>> getByType(@PathVariable String type) {
        return ResponseEntity.ok(documentService.findByType(type));
    }

    @PostMapping
    public ResponseEntity<Document> create(@RequestBody Document document) {
        return ResponseEntity.status(HttpStatus.CREATED).body(documentService.save(document));
    }

    @PutMapping("/{id}")
    public ResponseEntity<Document> update(@PathVariable Integer id,
                                           @RequestBody Document document) {
        return ResponseEntity.ok(documentService.update(id, document));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> delete(@PathVariable Integer id) {
        documentService.delete(id);
        return ResponseEntity.noContent().build();
    }
}
