package com.globaljobfinder.notification.service;

import com.globaljobfinder.notification.dto.NotificationDTO;
import com.globaljobfinder.notification.model.Notification;
import com.globaljobfinder.notification.repository.NotificationRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Sort;
import org.springframework.messaging.simp.SimpMessagingTemplate;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
@Slf4j
public class NotificationService {

    private final NotificationRepository notificationRepository;
    private final SimpMessagingTemplate messagingTemplate;

    @Transactional
    public NotificationDTO createNotification(Long userId, Long jobId, String jobTitle, 
                                             String company, String location, String message) {
        log.info("Creating notification for userId: {}, jobId: {}", userId, jobId);
        
        Notification notification = new Notification();
        notification.setUserId(userId);
        notification.setJobId(jobId);
        notification.setTitle("🎯 Nouvelle opportunité correspondant à votre profil !");
        notification.setMessage(message);
        notification.setJobTitle(jobTitle);
        notification.setCompany(company);
        notification.setLocation(location);
        notification.setType(Notification.NotificationType.JOB_MATCH);
        notification.setIsRead(false);
        
        Notification saved = notificationRepository.save(notification);
        NotificationDTO dto = mapToDTO(saved);
        
        // Send real-time notification via WebSocket
        sendRealTimeNotification(userId, dto);
        
        return dto;
    }

    public List<NotificationDTO> getUserNotifications(Long userId, int page, int size) {
        PageRequest pageRequest = PageRequest.of(page, size, Sort.by("createdAt").descending());
        Page<Notification> notifications = notificationRepository.findByUserId(userId, pageRequest);
        return notifications.stream().map(this::mapToDTO).collect(Collectors.toList());
    }

    public List<NotificationDTO> getUnreadNotifications(Long userId) {
        return notificationRepository.findByUserIdAndIsRead(userId, false)
                .stream()
                .map(this::mapToDTO)
                .collect(Collectors.toList());
    }

    public Long getUnreadCount(Long userId) {
        return notificationRepository.countByUserIdAndIsRead(userId, false);
    }

    @Transactional
    public void markAsRead(Long notificationId) {
        notificationRepository.findById(notificationId).ifPresent(notification -> {
            notification.setIsRead(true);
            notification.setReadAt(LocalDateTime.now());
            notificationRepository.save(notification);
            log.info("Marked notification {} as read", notificationId);
        });
    }

    @Transactional
    public void markAllAsRead(Long userId) {
        List<Notification> unread = notificationRepository.findByUserIdAndIsRead(userId, false);
        unread.forEach(notification -> {
            notification.setIsRead(true);
            notification.setReadAt(LocalDateTime.now());
        });
        notificationRepository.saveAll(unread);
        log.info("Marked all notifications as read for userId: {}", userId);
    }

    @Transactional
    public void deleteNotification(Long notificationId) {
        notificationRepository.deleteById(notificationId);
        log.info("Deleted notification: {}", notificationId);
    }

    /**
     * Send real-time notification to user via WebSocket
     */
    private void sendRealTimeNotification(Long userId, NotificationDTO notification) {
        try {
            String destination = "/topic/notifications/" + userId;
            messagingTemplate.convertAndSend(destination, notification);
            log.info("Sent real-time notification to user {} via WebSocket", userId);
        } catch (Exception e) {
            log.error("Failed to send real-time notification via WebSocket", e);
        }
    }

    private NotificationDTO mapToDTO(Notification notification) {
        NotificationDTO dto = new NotificationDTO();
        dto.setId(notification.getId());
        dto.setUserId(notification.getUserId());
        dto.setJobId(notification.getJobId());
        dto.setTitle(notification.getTitle());
        dto.setMessage(notification.getMessage());
        dto.setJobTitle(notification.getJobTitle());
        dto.setCompany(notification.getCompany());
        dto.setLocation(notification.getLocation());
        dto.setType(notification.getType().name());
        dto.setIsRead(notification.getIsRead());
        dto.setCreatedAt(notification.getCreatedAt());
        dto.setReadAt(notification.getReadAt());
        return dto;
    }
}
