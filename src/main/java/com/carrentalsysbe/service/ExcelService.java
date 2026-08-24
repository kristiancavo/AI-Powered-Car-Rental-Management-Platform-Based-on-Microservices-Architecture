package com.carrentalsysbe.service;

import com.carrentalsysbe.model.Car;
import com.carrentalsysbe.model.Customer;
import com.carrentalsysbe.model.Payment;
import com.carrentalsysbe.model.Rental;
import com.carrentalsysbe.repository.CarRepository;
import com.carrentalsysbe.repository.CustomerRepository;
import com.carrentalsysbe.repository.PaymentRepository;
import com.carrentalsysbe.repository.RentalRepository;
import lombok.RequiredArgsConstructor;
import org.apache.poi.ss.usermodel.*;
import org.apache.poi.xssf.usermodel.XSSFWorkbook;
import org.springframework.stereotype.Service;

import java.io.ByteArrayOutputStream;
import java.io.IOException;
import java.util.List;

@Service
@RequiredArgsConstructor
public class ExcelService {

    private final RentalRepository rentalRepository;
    private final PaymentRepository paymentRepository;
    private final CarRepository carRepository;
    private final CustomerRepository customerRepository;

    // ── RENTALS EXPORT ────────────────────────────────────────
    public byte[] exportRentals() throws IOException {
        List<Rental> rentals = rentalRepository.findAll();

        try (XSSFWorkbook workbook = new XSSFWorkbook()) {
            Sheet sheet = workbook.createSheet("Rentals");

            CellStyle headerStyle = createHeaderStyle(workbook);

            Row header = sheet.createRow(0);
            String[] columns = {"ID", "Customer", "Email", "Car", "Plate",
                    "Start Date", "End Date", "Days", "Total Price", "Status"};
            for (int i = 0; i < columns.length; i++) {
                Cell cell = header.createCell(i);
                cell.setCellValue(columns[i]);
                cell.setCellStyle(headerStyle);
            }

            int rowNum = 1;
            for (Rental r : rentals) {
                Row row = sheet.createRow(rowNum++);
                row.createCell(0).setCellValue(r.getId());
                row.createCell(1).setCellValue(r.getCustomer().getUser().getName());
                row.createCell(2).setCellValue(r.getCustomer().getUser().getEmail());
                row.createCell(3).setCellValue(r.getCar().getBrand() + " " + r.getCar().getModel());
                row.createCell(4).setCellValue(r.getCar().getPlate());
                row.createCell(5).setCellValue(r.getStartDate().toString());
                row.createCell(6).setCellValue(r.getEndDate().toString());
                row.createCell(7).setCellValue(r.getStartDate().until(r.getEndDate()).getDays());
                row.createCell(8).setCellValue(r.getTotalPrice().doubleValue());
                row.createCell(9).setCellValue(r.getStatus().name());
            }

            for (int i = 0; i < columns.length; i++) {
                sheet.autoSizeColumn(i);
            }

            ByteArrayOutputStream out = new ByteArrayOutputStream();
            workbook.write(out);
            return out.toByteArray();
        }
    }

    // ── PAYMENTS EXPORT ───────────────────────────────────────
    public byte[] exportPayments() throws IOException {
        List<Payment> payments = paymentRepository.findAll();

        try (XSSFWorkbook workbook = new XSSFWorkbook()) {
            Sheet sheet = workbook.createSheet("Payments");

            CellStyle headerStyle = createHeaderStyle(workbook);

            Row header = sheet.createRow(0);
            String[] columns = {"ID", "Customer", "Car", "Amount",
                    "Method", "Status", "Payment Date"};
            for (int i = 0; i < columns.length; i++) {
                Cell cell = header.createCell(i);
                cell.setCellValue(columns[i]);
                cell.setCellStyle(headerStyle);
            }

            int rowNum = 1;
            for (Payment p : payments) {
                Row row = sheet.createRow(rowNum++);
                row.createCell(0).setCellValue(p.getId());
                row.createCell(1).setCellValue(p.getRental().getCustomer().getUser().getName());
                row.createCell(2).setCellValue(p.getRental().getCar().getBrand() + " "
                        + p.getRental().getCar().getModel());
                row.createCell(3).setCellValue(p.getAmount().doubleValue());
                row.createCell(4).setCellValue(p.getMethod().name());
                row.createCell(5).setCellValue(p.getStatus().name());
                row.createCell(6).setCellValue(p.getPaymentDate().toString());
            }

            for (int i = 0; i < columns.length; i++) {
                sheet.autoSizeColumn(i);
            }

            ByteArrayOutputStream out = new ByteArrayOutputStream();
            workbook.write(out);
            return out.toByteArray();
        }
    }

    // ── CARS EXPORT ───────────────────────────────────────────
    public byte[] exportCars() throws IOException {
        List<Car> cars = carRepository.findAll();

        try (XSSFWorkbook workbook = new XSSFWorkbook()) {
            Sheet sheet = workbook.createSheet("Fleet");

            CellStyle headerStyle = createHeaderStyle(workbook);

            Row header = sheet.createRow(0);
            String[] columns = {"ID", "Brand", "Model", "Year", "Plate",
                    "Category", "Daily Rate", "Status", "Fuel Type", "Seats", "Current KM"};
            for (int i = 0; i < columns.length; i++) {
                Cell cell = header.createCell(i);
                cell.setCellValue(columns[i]);
                cell.setCellStyle(headerStyle);
            }

            int rowNum = 1;
            for (Car c : cars) {
                Row row = sheet.createRow(rowNum++);
                row.createCell(0).setCellValue(c.getId());
                row.createCell(1).setCellValue(c.getBrand());
                row.createCell(2).setCellValue(c.getModel());
                row.createCell(3).setCellValue(c.getYear());
                row.createCell(4).setCellValue(c.getPlate());
                row.createCell(5).setCellValue(c.getCategory().name());
                row.createCell(6).setCellValue(c.getDailyRate().doubleValue());
                row.createCell(7).setCellValue(c.getStatus().name());
                row.createCell(8).setCellValue(c.getFuelType() != null ? c.getFuelType() : "N/A");
                row.createCell(9).setCellValue(c.getSeats() != null ? c.getSeats() : 0);
                row.createCell(10).setCellValue(c.getCurrentKm() != null ? c.getCurrentKm() : 0);
            }

            for (int i = 0; i < columns.length; i++) {
                sheet.autoSizeColumn(i);
            }

            ByteArrayOutputStream out = new ByteArrayOutputStream();
            workbook.write(out);
            return out.toByteArray();
        }
    }

    // ── CUSTOMERS EXPORT ──────────────────────────────────────
    public byte[] exportCustomers() throws IOException {
        List<Customer> customers = customerRepository.findAll();

        try (XSSFWorkbook workbook = new XSSFWorkbook()) {
            Sheet sheet = workbook.createSheet("Customers");

            CellStyle headerStyle = createHeaderStyle(workbook);

            Row header = sheet.createRow(0);
            String[] columns = {"ID", "Name", "Email", "Phone", "License Number"};
            for (int i = 0; i < columns.length; i++) {
                Cell cell = header.createCell(i);
                cell.setCellValue(columns[i]);
                cell.setCellStyle(headerStyle);
            }

            int rowNum = 1;
            for (Customer c : customers) {
                Row row = sheet.createRow(rowNum++);
                row.createCell(0).setCellValue(c.getId());
                row.createCell(1).setCellValue(c.getUser().getName());
                row.createCell(2).setCellValue(c.getUser().getEmail());
                row.createCell(3).setCellValue(c.getUser().getPhone() != null
                        ? c.getUser().getPhone() : "N/A");
                row.createCell(4).setCellValue(c.getLicenseNumber() != null
                        ? c.getLicenseNumber() : "N/A");
            }

            for (int i = 0; i < columns.length; i++) {
                sheet.autoSizeColumn(i);
            }

            ByteArrayOutputStream out = new ByteArrayOutputStream();
            workbook.write(out);
            return out.toByteArray();
        }
    }

    // ── HELPER ────────────────────────────────────────────────
    private CellStyle createHeaderStyle(Workbook workbook) {
        CellStyle style = workbook.createCellStyle();
        Font font = workbook.createFont();
        font.setBold(true);
        font.setFontHeightInPoints((short) 11);
        style.setFont(font);
        style.setFillForegroundColor(IndexedColors.ORANGE.getIndex());
        style.setFillPattern(FillPatternType.SOLID_FOREGROUND);
        style.setBorderBottom(BorderStyle.THIN);
        style.setBorderTop(BorderStyle.THIN);
        style.setBorderLeft(BorderStyle.THIN);
        style.setBorderRight(BorderStyle.THIN);
        return style;
    }
}