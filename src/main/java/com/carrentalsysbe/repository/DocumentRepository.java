package com.carrentalsysbe.repository;

import com.carrentalsysbe.model.Document;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface DocumentRepository extends JpaRepository<Document, Long> {
    List<Document> findByCustomerId(Long customerId);
    List<Document> findByRentalId(Long rentalId);
    List<Document> findByDocumentType(Document.DocumentType documentType);
}