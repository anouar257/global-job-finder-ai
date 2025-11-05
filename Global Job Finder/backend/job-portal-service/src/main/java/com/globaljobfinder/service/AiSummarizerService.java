package com.globaljobfinder.service;

import com.globaljobfinder.dto.SummarizeRequest;
import com.globaljobfinder.dto.SummarizeResponse;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestTemplate;

@Service
@RequiredArgsConstructor
@Slf4j
public class AiSummarizerService {

    @Value("${ai.service.url}")
    private String aiServiceUrl;

    private final RestTemplate restTemplate = new RestTemplate();

    public String summarizeJobDescription(String description) {
        try {
            log.info("Calling AI service to summarize job description");

            SummarizeRequest request = SummarizeRequest.builder()
                    .text(description)
                    .sentenceCount(3)
                    .build();

            String url = aiServiceUrl + "/summarize";
            SummarizeResponse response = restTemplate.postForObject(url, request, SummarizeResponse.class);

            if (response != null && response.getSummary() != null) {
                return response.getSummary();
            } else {
                log.warn("AI service returned null summary");
                return description.substring(0, Math.min(description.length(), 500)) + "...";
            }
        } catch (Exception e) {
            log.error("Error calling AI service: {}", e.getMessage());
            // Fallback: return truncated description
            return description.substring(0, Math.min(description.length(), 500)) + "...";
        }
    }
}
