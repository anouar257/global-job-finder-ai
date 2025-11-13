package com.globaljobfinder.notification.controller;

import com.globaljobfinder.notification.dto.CandidatePreferencesDTO;
import com.globaljobfinder.notification.service.CandidatePreferencesService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/preferences")
@RequiredArgsConstructor
@CrossOrigin(origins = "http://localhost:4200")
@Tag(name = "Candidate Preferences", description = "Manage candidate job preferences")
public class PreferencesController {

    private final CandidatePreferencesService preferencesService;

    @PostMapping
    @Operation(summary = "Create or update candidate preferences")
    public ResponseEntity<CandidatePreferencesDTO> createOrUpdatePreferences(
            @Valid @RequestBody CandidatePreferencesDTO dto) {
        CandidatePreferencesDTO saved = preferencesService.createOrUpdatePreferences(dto);
        return ResponseEntity.status(HttpStatus.CREATED).body(saved);
    }

    @GetMapping("/{userId}")
    @Operation(summary = "Get candidate preferences by user ID")
    public ResponseEntity<CandidatePreferencesDTO> getPreferences(@PathVariable Long userId) {
        return preferencesService.getPreferences(userId)
                .map(ResponseEntity::ok)
                .orElse(ResponseEntity.notFound().build());
    }

    @PutMapping("/{userId}/notifications")
    @Operation(summary = "Toggle notifications for user")
    public ResponseEntity<Void> toggleNotifications(
            @PathVariable Long userId, 
            @RequestParam Boolean enabled) {
        preferencesService.toggleNotifications(userId, enabled);
        return ResponseEntity.ok().build();
    }

    @DeleteMapping("/{userId}")
    @Operation(summary = "Delete candidate preferences")
    public ResponseEntity<Void> deletePreferences(@PathVariable Long userId) {
        preferencesService.deletePreferences(userId);
        return ResponseEntity.noContent().build();
    }
}
