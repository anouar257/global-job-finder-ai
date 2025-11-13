package com.globaljobfinder.kafka;

import com.globaljobfinder.dto.JobMatchEvent;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.kafka.core.KafkaTemplate;
import org.springframework.stereotype.Service;

/**
 * Kafka producer to send job events to notification service
 */
@Service
@RequiredArgsConstructor
@Slf4j
public class JobEventProducer {

    private final KafkaTemplate<String, JobMatchEvent> kafkaTemplate;
    private static final String TOPIC = "job-events";

    public void sendJobEvent(JobMatchEvent jobEvent) {
        try {
            log.info("Sending job event to Kafka: jobId={}, title={}", 
                     jobEvent.getJobId(), jobEvent.getTitle());
            
            kafkaTemplate.send(TOPIC, String.valueOf(jobEvent.getJobId()), jobEvent);
            
            log.info("Successfully sent job event to Kafka topic: {}", TOPIC);
        } catch (Exception e) {
            log.error("Failed to send job event to Kafka", e);
            // Don't throw exception - job creation should succeed even if Kafka fails
        }
    }
}
