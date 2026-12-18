
package com.reloop.market.controllers;

import java.util.List;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import com.reloop.market.dto.NotificationResponse;
import com.reloop.market.services.NotificationService;

@RestController
@RequestMapping("/api/notifications")
public class NotificationController {

    private final NotificationService notificationService;

    public NotificationController(
            NotificationService notificationService) {
        this.notificationService = notificationService;
    }

    // Get all notifications for the logged-in user
    @GetMapping
    public List<NotificationResponse> getMyNotifications() {
        return notificationService.getMyNotifications();
    }

    // Get unread notifications
    @GetMapping("/unread")
    public List<NotificationResponse> getMyUnreadNotifications() {
        return notificationService.getMyUnreadNotifications();
    }

    // Mark a notification as read
    @PutMapping("/{id}/read")
    public ResponseEntity<NotificationResponse> markAsRead(
            @PathVariable Long id) {
        return ResponseEntity.ok(
                notificationService.markAsRead(id));
    }
}
