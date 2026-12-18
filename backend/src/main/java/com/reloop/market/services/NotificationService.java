
package com.reloop.market.services;

import java.util.List;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.reloop.market.dto.NotificationResponse;
import com.reloop.market.models.Notification;
import com.reloop.market.models.Users;
import com.reloop.market.repos.NotificationRepository;
import com.reloop.market.repos.UserRepository;

@Service
public class NotificationService {

    private final NotificationRepository notificationRepository;
    private final UserRepository userRepository;
    private final AuthenticatedUserService authenticatedUserService;

    public NotificationService(
            NotificationRepository notificationRepository,
            UserRepository userRepository,
            AuthenticatedUserService authenticatedUserService) {
        this.notificationRepository = notificationRepository;
        this.userRepository = userRepository;
        this.authenticatedUserService = authenticatedUserService;
    }

    // Create a notification for a specific user
    public Notification createNotification(
            Long userId, String message, String type) {

        Users user = userRepository.findById(userId)
                .orElseThrow(() ->
                        new IllegalArgumentException("User not found."));

        Notification notification = new Notification();
        notification.setUser(user);
        notification.setMessage(message);
        notification.setType(type);
        notification.setIsRead(false);

        return notificationRepository.save(notification);
    }

    // Get all notifications for the logged-in user
    @Transactional(readOnly = true)
    public List<NotificationResponse> getMyNotifications() {

        Users currentUser = authenticatedUserService.getCurrentUser();

        return notificationRepository
                .findByUserIdOrderByCreatedAtDesc(currentUser.getId())
                .stream()
                .map(this::convertToResponse)
                .toList();
    }

    // Get unread notifications for the logged-in user
    @Transactional(readOnly = true)
    public List<NotificationResponse> getMyUnreadNotifications() {

        Users currentUser = authenticatedUserService.getCurrentUser();

        return notificationRepository
                .findByUserIdAndIsReadOrderByCreatedAtDesc(
                        currentUser.getId(), false)
                .stream()
                .map(this::convertToResponse)
                .toList();
    }

    // Mark a notification as read
    public NotificationResponse markAsRead(Long notificationId) {

        Users currentUser = authenticatedUserService.getCurrentUser();

        Notification notification = notificationRepository
                .findById(notificationId)
                .orElseThrow(() ->
                        new IllegalArgumentException("Notification not found."));

        if (!notification.getUser().getId().equals(currentUser.getId())) {
            throw new org.springframework.security.access.AccessDeniedException(
                    "You cannot access another user's notification.");
        }

        notification.setIsRead(true);

        return convertToResponse(
                notificationRepository.save(notification));
    }

    private NotificationResponse convertToResponse(
            Notification notification) {

        return new NotificationResponse(
                notification.getId(),
                notification.getMessage(),
                notification.getType(),
                notification.getIsRead(),
                notification.getCreatedAt()
        );
    }
}
