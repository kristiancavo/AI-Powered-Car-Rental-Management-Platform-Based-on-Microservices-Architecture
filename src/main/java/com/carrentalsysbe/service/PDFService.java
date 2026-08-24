package com.carrentalsysbe.service;

import com.carrentalsysbe.model.Payment;
import com.carrentalsysbe.model.Rental;
import com.itextpdf.kernel.colors.ColorConstants;
import com.itextpdf.kernel.pdf.PdfDocument;
import com.itextpdf.kernel.pdf.PdfWriter;
import com.itextpdf.layout.Document;
import com.itextpdf.layout.element.Cell;
import com.itextpdf.layout.element.Paragraph;
import com.itextpdf.layout.element.Table;
import com.itextpdf.layout.properties.TextAlignment;
import com.itextpdf.layout.properties.UnitValue;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.io.ByteArrayOutputStream;
import java.time.format.DateTimeFormatter;

@Service
@RequiredArgsConstructor
public class PDFService {

    private static final DateTimeFormatter DATE_FORMAT = DateTimeFormatter.ofPattern("dd/MM/yyyy");

    // ── RENTAL AGREEMENT ──────────────────────────────────────
    public byte[] generateRentalAgreement(Rental rental) {
        ByteArrayOutputStream out = new ByteArrayOutputStream();

        PdfWriter writer = new PdfWriter(out);
        PdfDocument pdf = new PdfDocument(writer);
        Document doc = new Document(pdf);

        doc.add(new Paragraph("Victoria Rental")
                .setFontSize(24)
                .setBold()
                .setTextAlignment(TextAlignment.CENTER));

        doc.add(new Paragraph("RENTAL AGREEMENT")
                .setFontSize(16)
                .setBold()
                .setTextAlignment(TextAlignment.CENTER)
                .setMarginBottom(10));

        doc.add(new Paragraph("Agreement No: #" + rental.getId())
                .setFontSize(11)
                .setTextAlignment(TextAlignment.RIGHT));

        doc.add(new Paragraph("Date: " + rental.getCreatedAt().format(DateTimeFormatter.ofPattern("dd/MM/yyyy HH:mm")))
                .setFontSize(11)
                .setTextAlignment(TextAlignment.RIGHT)
                .setMarginBottom(10));

        doc.add(new Paragraph("CUSTOMER DETAILS")
                .setFontSize(13)
                .setBold()
                .setMarginBottom(8));

        Table customerTable = new Table(UnitValue.createPercentArray(new float[]{1, 2}))
                .setWidth(UnitValue.createPercentValue(100));

        addTableRow(customerTable, "Name", rental.getCustomer().getUser().getName());
        addTableRow(customerTable, "Email", rental.getCustomer().getUser().getEmail());
        addTableRow(customerTable, "Phone", rental.getCustomer().getUser().getPhone() != null
                ? rental.getCustomer().getUser().getPhone() : "N/A");
        addTableRow(customerTable, "License No", rental.getCustomer().getLicenseNumber() != null
                ? rental.getCustomer().getLicenseNumber() : "N/A");

        doc.add(customerTable);
        doc.add(new Paragraph(" ").setMarginBottom(15));

        doc.add(new Paragraph("VEHICLE DETAILS")
                .setFontSize(13)
                .setBold()
                .setMarginBottom(8));

        Table carTable = new Table(UnitValue.createPercentArray(new float[]{1, 2}))
                .setWidth(UnitValue.createPercentValue(100));

        addTableRow(carTable, "Brand & Model", rental.getCar().getBrand() + " " + rental.getCar().getModel());
        addTableRow(carTable, "Year", String.valueOf(rental.getCar().getYear()));
        addTableRow(carTable, "Plate", rental.getCar().getPlate());
        addTableRow(carTable, "Category", rental.getCar().getCategory().name());
        addTableRow(carTable, "Fuel Type", rental.getCar().getFuelType() != null
                ? rental.getCar().getFuelType() : "N/A");

        doc.add(carTable);
        doc.add(new Paragraph(" ").setMarginBottom(15));

        doc.add(new Paragraph("RENTAL DETAILS")
                .setFontSize(13)
                .setBold()
                .setMarginBottom(8));

        Table rentalTable = new Table(UnitValue.createPercentArray(new float[]{1, 2}))
                .setWidth(UnitValue.createPercentValue(100));

        addTableRow(rentalTable, "Pickup Date", rental.getStartDate().format(DATE_FORMAT));
        addTableRow(rentalTable, "Return Date", rental.getEndDate().format(DATE_FORMAT));
        addTableRow(rentalTable, "Duration",
                rental.getStartDate().until(rental.getEndDate()).getDays() + " days");
        addTableRow(rentalTable, "Daily Rate", "$" + rental.getCar().getDailyRate());
        addTableRow(rentalTable, "Total Price", "$" + rental.getTotalPrice());
        addTableRow(rentalTable, "Status", rental.getStatus().name());

        doc.add(rentalTable);
        doc.add(new Paragraph(" ").setMarginBottom(10));

        doc.add(new Paragraph("SIGNATURES")
                .setFontSize(13)
                .setBold()
                .setMarginBottom(10));

        Table sigTable = new Table(UnitValue.createPercentArray(new float[]{1, 1}))
                .setWidth(UnitValue.createPercentValue(100));

        sigTable.addCell(new Cell().add(new Paragraph("Customer Signature:\n\n\n_____________________")
                .setFontSize(11)).setBorder(com.itextpdf.layout.borders.Border.NO_BORDER));
        sigTable.addCell(new Cell().add(new Paragraph("Company Representative:\n\n\n_____________________")
                .setFontSize(11)).setBorder(com.itextpdf.layout.borders.Border.NO_BORDER));

        doc.add(sigTable);

        doc.add(new Paragraph("\nVictoria Rental— Albania's finest fleet")
                .setFontSize(9)
                .setTextAlignment(TextAlignment.CENTER)
                .setFontColor(ColorConstants.GRAY)
                .setMarginTop(5));

        doc.close();
        return out.toByteArray();
    }

    // ── INVOICE ───────────────────────────────────────────────
    public byte[] generateInvoice(Payment payment) {
        ByteArrayOutputStream out = new ByteArrayOutputStream();

        PdfWriter writer = new PdfWriter(out);
        PdfDocument pdf = new PdfDocument(writer);
        Document doc = new Document(pdf);

        Rental rental = payment.getRental();

        doc.add(new Paragraph("Victoria Rental")
                .setFontSize(24)
                .setBold()
                .setTextAlignment(TextAlignment.CENTER));

        doc.add(new Paragraph("INVOICE")
                .setFontSize(16)
                .setBold()
                .setTextAlignment(TextAlignment.CENTER)
                .setMarginBottom(10));

        doc.add(new Paragraph("Invoice No: INV-" + payment.getId())
                .setFontSize(11)
                .setTextAlignment(TextAlignment.RIGHT));

        doc.add(new Paragraph("Date: " + payment.getPaymentDate()
                .format(DateTimeFormatter.ofPattern("dd/MM/yyyy HH:mm")))
                .setFontSize(11)
                .setTextAlignment(TextAlignment.RIGHT)
                .setMarginBottom(10));

        doc.add(new Paragraph("BILL TO")
                .setFontSize(13)
                .setBold()
                .setMarginBottom(8));

        doc.add(new Paragraph(rental.getCustomer().getUser().getName()).setFontSize(11));
        doc.add(new Paragraph(rental.getCustomer().getUser().getEmail()).setFontSize(11));
        doc.add(new Paragraph(" ").setMarginBottom(15));

        doc.add(new Paragraph("INVOICE ITEMS")
                .setFontSize(13)
                .setBold()
                .setMarginBottom(8));

        Table itemTable = new Table(UnitValue.createPercentArray(new float[]{3, 1, 1, 1}))
                .setWidth(UnitValue.createPercentValue(100));

        itemTable.addHeaderCell(new Cell().add(new Paragraph("Description").setBold())
                .setBackgroundColor(ColorConstants.LIGHT_GRAY));
        itemTable.addHeaderCell(new Cell().add(new Paragraph("Days").setBold())
                .setBackgroundColor(ColorConstants.LIGHT_GRAY)
                .setTextAlignment(TextAlignment.CENTER));
        itemTable.addHeaderCell(new Cell().add(new Paragraph("Rate/Day").setBold())
                .setBackgroundColor(ColorConstants.LIGHT_GRAY)
                .setTextAlignment(TextAlignment.RIGHT));
        itemTable.addHeaderCell(new Cell().add(new Paragraph("Total").setBold())
                .setBackgroundColor(ColorConstants.LIGHT_GRAY)
                .setTextAlignment(TextAlignment.RIGHT));

        long days = rental.getStartDate().until(rental.getEndDate()).getDays();
        String description = rental.getCar().getBrand() + " " + rental.getCar().getModel()
                + " (" + rental.getCar().getPlate() + ")\n"
                + rental.getStartDate().format(DATE_FORMAT) + " → "
                + rental.getEndDate().format(DATE_FORMAT);

        itemTable.addCell(new Cell().add(new Paragraph(description).setFontSize(11)));
        itemTable.addCell(new Cell().add(new Paragraph(String.valueOf(days)).setFontSize(11))
                .setTextAlignment(TextAlignment.CENTER));
        itemTable.addCell(new Cell().add(new Paragraph("$" + rental.getCar().getDailyRate()).setFontSize(11))
                .setTextAlignment(TextAlignment.RIGHT));
        itemTable.addCell(new Cell().add(new Paragraph("$" + rental.getTotalPrice()).setFontSize(11))
                .setTextAlignment(TextAlignment.RIGHT));

        doc.add(itemTable);
        doc.add(new Paragraph(" ").setMarginBottom(10));

        Table totalTable = new Table(UnitValue.createPercentArray(new float[]{3, 1}))
                .setWidth(UnitValue.createPercentValue(100));

        totalTable.addCell(new Cell().add(new Paragraph("TOTAL AMOUNT DUE").setBold().setFontSize(13))
                .setBorder(com.itextpdf.layout.borders.Border.NO_BORDER)
                .setTextAlignment(TextAlignment.RIGHT));
        totalTable.addCell(new Cell().add(new Paragraph("$" + payment.getAmount()).setBold().setFontSize(13))
                .setBorder(com.itextpdf.layout.borders.Border.NO_BORDER)
                .setTextAlignment(TextAlignment.RIGHT));

        doc.add(totalTable);
        doc.add(new Paragraph(" ").setMarginBottom(15));

        Table payTable = new Table(UnitValue.createPercentArray(new float[]{1, 2}))
                .setWidth(UnitValue.createPercentValue(100));

        addTableRow(payTable, "Payment Method", payment.getMethod().name());
        addTableRow(payTable, "Payment Status", payment.getStatus().name());
        addTableRow(payTable, "Payment Date",
                payment.getPaymentDate().format(DateTimeFormatter.ofPattern("dd/MM/yyyy HH:mm")));

        doc.add(payTable);

        doc.add(new Paragraph("\nThank you for choosing Victoria Rental!")
                .setFontSize(11)
                .setTextAlignment(TextAlignment.CENTER)
                .setMarginTop(20));

        doc.add(new Paragraph("Victoria Rental — Albania's finest fleet")
                .setFontSize(9)
                .setTextAlignment(TextAlignment.CENTER)
                .setFontColor(ColorConstants.GRAY));

        doc.close();
        return out.toByteArray();
    }

    // ── HELPER ────────────────────────────────────────────────
    private void addTableRow(Table table, String label, String value) {
        table.addCell(new Cell().add(new Paragraph(label).setBold().setFontSize(11))
                .setBackgroundColor(ColorConstants.LIGHT_GRAY));
        table.addCell(new Cell().add(new Paragraph(value).setFontSize(11)));
    }
}