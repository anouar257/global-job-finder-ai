package com.globaljobfinder.notification.kafka;

import com.globaljobfinder.notification.dto.JobMatchEvent;
import com.globaljobfinder.notification.service.JobMatchingService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.kafka.annotation.KafkaListener;
import org.springframework.stereotype.Component;

/**
 * Kafka consumer that listens for new job events
 */
@Component
@RequiredArgsConstructor
@Slf4j
public class JobEventConsumer {

    private final JobMatchingService jobMatchingService;

    @KafkaListener(topics = "job-events", groupId = "notification-service-group")
    public void consumeJobEvent(JobMatchEvent jobEvent) {
        try {
            log.info("Received job event from Kafka: jobId={}, title={}", 
                     jobEvent.getJobId(), jobEvent.getTitle());
            
            jobMatchingService.processNewJob(jobEvent);
            
            log.info("Successfully processed job event: {}", jobEvent.getJobId());
        } catch (Exception e) {
            log.error("Error processing job event: {}", jobEvent.getJobId(), e);
            // Could implement retry logic or dead-letter queue here
        }
    }
}
