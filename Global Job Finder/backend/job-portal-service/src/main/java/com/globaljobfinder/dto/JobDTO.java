package com.globaljobfinder.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class JobDTO {
    private Long id;
    private String title;
    private String company;
    private String description;
    private String jobType;
    private String location;
    private String salary;
    private String companyLogo;
    private String url;
    private String tags;
    private String sourceApi;
    private LocalDateTime publishedAt;
    private LocalDateTime createdAt;
}
