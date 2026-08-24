package com.carrentalsysbe.service;

import com.carrentalsysbe.model.Customer;
import com.carrentalsysbe.model.Document;
import com.carrentalsysbe.model.Rental;
import com.carrentalsysbe.repository.CustomerRepository;
import com.carrentalsysbe.repository.DocumentRepository;
import com.carrentalsysbe.repository.RentalRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.util.List;
import java.util.UUID;

@Service
@RequiredArgsConstructor
public class DocumentService {

    private final DocumentRepository documentRepository;
    private final CustomerRepository customerRepository;
    private final RentalRepository rentalRepository;

    @Value("${app.documents.dir}")
    private String documentsDir;

    public List<Document> getAllDocuments() {
        return documentRepository.findAll();
    }

    public List<Document> getDocumentsByCustomer(Long customerId) {
        return documentRepository.findByCustomerId(customerId);
    }

    public List<Document> getDocumentsByRental(Long rentalId) {
        return documentRepository.findByRentalId(rentalId);
    }

    public Document getDocumentById(Long id) {
        return documentRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Document not found with id: " + id));
    }

    public Document uploadDocument(Long customerId, Long rentalId,
                                   Document.DocumentType documentType,
                                   MultipartFile file) throws IOException {
        Customer customer = customerRepository.findById(customerId)
                .orElseThrow(() -> new RuntimeException("Customer not found with id: " + customerId));

        Path uploadPath = Paths.get(documentsDir);
        if (!Files.exists(uploadPath)) {
            Files.createDirectories(uploadPath);
        }

        String originalFilename = file.getOriginalFilename();
        String extension = originalFilename != null && originalFilename.contains(".")
                ? originalFilename.substring(originalFilename.lastIndexOf("."))
                : "";
        String filename = UUID.randomUUID() + extension;
        Path filePath = uploadPath.resolve(filename);
        Files.copy(file.getInputStream(), filePath);

        Document document = Document.builder()
                .customer(customer)
                .filename(originalFilename)
                .filePath(filePath.toString())
                .documentType(documentType)
                .build();

        if (rentalId != null) {
            Rental rental = rentalRepository.findById(rentalId)
                    .orElseThrow(() -> new RuntimeException("Rental not found with id: " + rentalId));
            document.setRental(rental);
        }

        return documentRepository.save(document);
    }

    public void deleteDocument(Long id) throws IOException {
        Document document = getDocumentById(id);
        Path filePath = Paths.get(document.getFilePath());
        Files.deleteIfExists(filePath);
        documentRepository.delete(document);
    }
}
