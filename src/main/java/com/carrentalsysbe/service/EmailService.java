package com.carrentalsysbe.service;

import com.carrentalsysbe.model.Payment;
import com.carrentalsysbe.model.Rental;
import lombok.RequiredArgsConstructor;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.mail.javamail.MimeMessageHelper;
import org.springframework.scheduling.annotation.Async;
import org.springframework.stereotype.Service;

import jakarta.mail.internet.MimeMessage;
import java.time.format.DateTimeFormatter;

@Service
@RequiredArgsConstructor
public class EmailService {

    private final JavaMailSender mailSender;

    private static final String FROM = "victoriarental2026@gmail.com";
    private static final String FROM_NAME = "Victoria Rental";
    private static final DateTimeFormatter DATE_FORMAT = DateTimeFormatter.ofPattern("dd/MM/yyyy");

    @Async
    public void sendBookingConfirmation(Rental rental) {
        String to = rental.getCustomer().getUser().getEmail();
        String subject = "Booking Confirmation #" + rental.getId() + " — Victoria Rental";
        String body = """
                <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
                    <div style="background: #111; padding: 20px; text-align: center;">
                        <h1 style="color: #fff; margin: 0; font-size: 24px; letter-spacing: 2px;">
                            VICTORIA <span style="color: #FF6600;">RENTAL</span>
                        </h1>
                    </div>
                    <div style="padding: 30px; background: #fff; border: 1px solid #eee;">
                        <h2 style="color: #111;">Booking Confirmed!</h2>
                        <p style="color: #555;">Dear <strong>%s</strong>, your rental has been confirmed.</p>
                        <div style="background: #f9f9f9; border-left: 4px solid #FF6600; padding: 15px; margin: 20px 0;">
                            <p><strong>Booking ID:</strong> #%d</p>
                            <p><strong>Vehicle:</strong> %s %s (%s)</p>
                            <p><strong>Pickup Date:</strong> %s</p>
                            <p><strong>Return Date:</strong> %s</p>
                            <p><strong>Total Price:</strong> $%s</p>
                        </div>
                        <p style="color: #555;">Thank you for choosing Victoria Rental!</p>
                    </div>
                    <div style="background: #FF6600; padding: 15px; text-align: center;">
                        <p style="color: #fff; margin: 0; font-size: 12px;">Victoria Rental — Albania's finest fleet</p>
                    </div>
                </div>
                """.formatted(
                rental.getCustomer().getUser().getName(),
                rental.getId(),
                rental.getCar().getBrand(),
                rental.getCar().getModel(),
                rental.getCar().getPlate(),
                rental.getStartDate().format(DATE_FORMAT),
                rental.getEndDate().format(DATE_FORMAT),
                rental.getTotalPrice()
        );
        sendHtmlEmail(to, subject, body);
    }

    @Async
    public void sendPaymentConfirmation(Payment payment) {
        String to = payment.getRental().getCustomer().getUser().getEmail();
        String subject = "Payment Confirmed — Victoria Rental";
        String body = """
                <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
                    <div style="background: #111; padding: 20px; text-align: center;">
                        <h1 style="color: #fff; margin: 0; font-size: 24px; letter-spacing: 2px;">
                            VICTORIA <span style="color: #FF6600;">RENTAL</span>
                        </h1>
                    </div>
                    <div style="padding: 30px; background: #fff; border: 1px solid #eee;">
                        <h2 style="color: #111;">Payment Received!</h2>
                        <p style="color: #555;">Dear <strong>%s</strong>, your payment has been processed successfully.</p>
                        <div style="background: #f9f9f9; border-left: 4px solid #FF6600; padding: 15px; margin: 20px 0;">
                            <p><strong>Payment ID:</strong> #%d</p>
                            <p><strong>Amount:</strong> $%s</p>
                            <p><strong>Method:</strong> %s</p>
                            <p><strong>Status:</strong> %s</p>
                        </div>
                        <p style="color: #555;">Thank you for choosing Victoria Rental!</p>
                    </div>
                    <div style="background: #FF6600; padding: 15px; text-align: center;">
                        <p style="color: #fff; margin: 0; font-size: 12px;">Victoria Rental — Albania's finest fleet</p>
                    </div>
                </div>
                """.formatted(
                payment.getRental().getCustomer().getUser().getName(),
                payment.getId(),
                payment.getAmount(),
                payment.getMethod().name(),
                payment.getStatus().name()
        );
        sendHtmlEmail(to, subject, body);
    }

    @Async
    public void sendRentalReminder(Rental rental) {
        String to = rental.getCustomer().getUser().getEmail();
        String subject = "Reminder: Your rental ends tomorrow — Victoria Rental";
        String body = """
                <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
                    <div style="background: #111; padding: 20px; text-align: center;">
                        <h1 style="color: #fff; margin: 0; font-size: 24px; letter-spacing: 2px;">
                            VICTORIA <span style="color: #FF6600;">RENTAL</span>
                        </h1>
                    </div>
                    <div style="padding: 30px; background: #fff; border: 1px solid #eee;">
                        <h2 style="color: #111;">Return Reminder</h2>
                        <p style="color: #555;">Dear <strong>%s</strong>, this is a reminder that your rental ends tomorrow.</p>
                        <div style="background: #fff9f5; border-left: 4px solid #FF6600; padding: 15px; margin: 20px 0;">
                            <p><strong>Vehicle:</strong> %s %s (%s)</p>
                            <p><strong>Return Date:</strong> %s</p>
                        </div>
                        <p style="color: #555;">Please return the vehicle on time to avoid additional charges.</p>
                    </div>
                    <div style="background: #FF6600; padding: 15px; text-align: center;">
                        <p style="color: #fff; margin: 0; font-size: 12px;">Victoria Rental — Albania's finest fleet</p>
                    </div>
                </div>
                """.formatted(
                rental.getCustomer().getUser().getName(),
                rental.getCar().getBrand(),
                rental.getCar().getModel(),
                rental.getCar().getPlate(),
                rental.getEndDate().format(DATE_FORMAT)
        );
        sendHtmlEmail(to, subject, body);
    }

    @Async
    public void sendTheftAlert(String adminEmail, String carInfo, double lat, double lng) {
        String subject = "🚨 THEFT ALERT — Vehicle Outside Albania";
        String body = """
                <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
                    <div style="background: #cc0000; padding: 20px; text-align: center;">
                        <h1 style="color: #fff; margin: 0; font-size: 24px;">🚨 THEFT ALERT</h1>
                    </div>
                    <div style="padding: 30px; background: #fff; border: 1px solid #eee;">
                        <h2 style="color: #cc0000;">Vehicle Outside Albania!</h2>
                        <div style="background: #fff0f0; border-left: 4px solid #cc0000; padding: 15px; margin: 20px 0;">
                            <p><strong>Vehicle:</strong> %s</p>
                            <p><strong>Last Known Location:</strong> [%.4f, %.4f]</p>
                            <p><strong>Status:</strong> OUTSIDE ALBANIA GEOFENCE</p>
                        </div>
                        <p>Immediate action required. Please contact authorities.</p>
                    </div>
                    <div style="background: #FF6600; padding: 15px; text-align: center;">
                        <p style="color: #fff; margin: 0; font-size: 12px;">Victoria Rental Security System</p>
                    </div>
                </div>
                """.formatted(carInfo, lat, lng);
        sendHtmlEmail(adminEmail, subject, body);
    }

    @Async
    public void sendPasswordResetEmail(String to, String name, String resetLink) {
        String subject = "Password Reset — Victoria Rental";
        String body = """
                <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
                    <div style="background: #111; padding: 20px; text-align: center;">
                        <h1 style="color: #fff; margin: 0; font-size: 24px; letter-spacing: 2px;">
                            VICTORIA <span style="color: #FF6600;">RENTAL</span>
                        </h1>
                    </div>
                    <div style="padding: 30px; background: #fff; border: 1px solid #eee;">
                        <h2 style="color: #111;">Reset Your Password</h2>
                        <p style="color: #555;">Dear <strong>%s</strong>, we received a request to reset your password.</p>
                        <p style="color: #555;">Click the button below to reset your password. This link expires in 1 hour.</p>
                        <div style="text-align: center; margin: 30px 0;">
                            <a href="%s" style="background: #FF6600; color: #fff; padding: 14px 32px; border-radius: 4px; text-decoration: none; font-weight: 700; font-size: 14px; letter-spacing: 1px;">
                                RESET PASSWORD
                            </a>
                        </div>
                        <p style="color: #aaa; font-size: 12px;">If you didn't request a password reset, you can safely ignore this email.</p>
                    </div>
                    <div style="background: #FF6600; padding: 15px; text-align: center;">
                        <p style="color: #fff; margin: 0; font-size: 12px;">Victoria Rental — Albania's finest fleet</p>
                    </div>
                </div>
                """.formatted(name, resetLink);
        sendHtmlEmail(to, subject, body);
    }

    private void sendHtmlEmail(String to, String subject, String body) {
        try {
            MimeMessage message = mailSender.createMimeMessage();
            MimeMessageHelper helper = new MimeMessageHelper(message, true, "UTF-8");
            helper.setFrom(FROM, FROM_NAME);
            helper.setTo(to);
            helper.setSubject(subject);
            helper.setText(body, true);
            mailSender.send(message);
        } catch (Exception e) {
            System.err.println("Failed to send email to " + to + ": " + e.getMessage());
        }
    }
}