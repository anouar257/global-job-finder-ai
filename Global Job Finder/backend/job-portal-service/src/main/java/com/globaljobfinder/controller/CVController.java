package com.globaljobfinder.controller;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.client.RestTemplate;
import org.springframework.web.multipart.MultipartFile;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;

import java.util.HashMap;
import java.util.Map;

@RestController
@RequestMapping("/api/cv")
@CrossOrigin(origins = "*", maxAge = 3600)
public class CVController {

    private static final Logger logger = LoggerFactory.getLogger(CVController.class);

    @Autowired
    private RestTemplate restTemplate;

    @Value("${ai.service.url:http://ai-summarizer-service:8000}")
    private String aiServiceUrl;

    /**
     * Upload and parse CV file
     * Sends the file to the AI service for analysis
     */
    @PostMapping("/parse")
    public ResponseEntity<?> parseCv(@RequestParam("file") MultipartFile file) {
        try {
            logger.info("Received CV file: {}", file.getOriginalFilename());

            // Validate file
            if (file.isEmpty()) {
                return ResponseEntity.badRequest().body(createErrorResponse("File is empty"));
            }

            // Validate file type
            String filename = file.getOriginalFilename();
            if (!filename.endsWith(".pdf") && !filename.endsWith(".docx") && !filename.endsWith(".doc")) {
                return ResponseEntity.badRequest()
                        .body(createErrorResponse("Only PDF and DOCX files are supported"));
            }

            // Validate file size (max 10MB)
            if (file.getSize() > 10 * 1024 * 1024) {
                return ResponseEntity.badRequest()
                        .body(createErrorResponse("File size exceeds 10MB limit"));
            }

            // Call AI service to parse CV
            try {
                org.springframework.http.HttpHeaders headers = new org.springframework.http.HttpHeaders();
                headers.setContentType(org.springframework.http.MediaType.MULTIPART_FORM_DATA);

                org.springframework.util.MultiValueMap<String, Object> body = new org.springframework.util.LinkedMultiValueMap<>();
                body.add("file", new org.springframework.core.io.ByteArrayResource(file.getBytes()) {
                    @Override
                    public String getFilename() {
                        return file.getOriginalFilename();
                    }
                });

                org.springframework.http.HttpEntity<org.springframework.util.MultiValueMap<String, Object>> requestEntity =
                        new org.springframework.http.HttpEntity<>(body, headers);

                logger.info("Calling AI service at: {}/parse-cv", aiServiceUrl);

                ResponseEntity<Map> response = restTemplate.postForEntity(
                        aiServiceUrl + "/parse-cv",
                        requestEntity,
                        Map.class
                );

                if (response.getStatusCode() == HttpStatus.OK && response.getBody() != null) {
                    logger.info("Successfully parsed CV from AI service");
                    return ResponseEntity.ok(response.getBody());
                } else {
                    logger.error("AI service returned error: {}", response.getStatusCode());
                    return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                            .body(createErrorResponse("Error parsing CV from AI service"));
                }

            } catch (Exception e) {
                logger.error("Error calling AI service: ", e);
                return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                        .body(createErrorResponse("Error communicating with AI service: " + e.getMessage()));
            }

        } catch (Exception e) {
            logger.error("Error processing CV upload: ", e);
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(createErrorResponse("Error processing CV: " + e.getMessage()));
        }
    }

    /**
     * Health check endpoint
     */
    @GetMapping("/health")
    public ResponseEntity<?> health() {
        Map<String, String> response = new HashMap<>();
        response.put("status", "healthy");
        response.put("service", "CV Parser Service");
        return ResponseEntity.ok(response);
    }

    /**
     * Helper method to create error response
     */
    private Map<String, String> createErrorResponse(String message) {
        Map<String, String> error = new HashMap<>();
        error.put("error", message);
        return error;
    }
}
