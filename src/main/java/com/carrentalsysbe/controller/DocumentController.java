package com.carrentalsysbe.controller;

import com.carrentalsysbe.model.Document;
import com.carrentalsysbe.service.DocumentService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.util.List;

@RestController
@RequestMapping("/api/documents")
@RequiredArgsConstructor
public class DocumentController {

    private final DocumentService documentService;

    @GetMapping
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<List<Document>> getAllDocuments() {
        return ResponseEntity.ok(documentService.getAllDocuments());
    }

    @GetMapping("/customer/{customerId}")
    public ResponseEntity<List<Document>> getDocumentsByCustomer(@PathVariable Long customerId) {
        return ResponseEntity.ok(documentService.getDocumentsByCustomer(customerId));
    }

    @GetMapping("/rental/{rentalId}")
    public ResponseEntity<List<Document>> getDocumentsByRental(@PathVariable Long rentalId) {
        return ResponseEntity.ok(documentService.getDocumentsByRental(rentalId));
    }

    @GetMapping("/{id}")
    public ResponseEntity<Document> getDocumentById(@PathVariable Long id) {
        return ResponseEntity.ok(documentService.getDocumentById(id));
    }

    @PostMapping("/upload/customer/{customerId}")
    public ResponseEntity<Document> uploadDocument(
            @PathVariable Long customerId,
            @RequestParam(required = false) Long rentalId,
            @RequestParam Document.DocumentType documentType,
            @RequestParam MultipartFile file) throws IOException {
        return ResponseEntity.ok(documentService.uploadDocument(customerId, rentalId, documentType, file));
    }

    @DeleteMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<Void> deleteDocument(@PathVariable Long id) throws IOException {
        documentService.deleteDocument(id);
        return ResponseEntity.noContent().build();
    }
}
