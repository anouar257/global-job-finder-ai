package com.globaljobfinder.dto;

import java.util.List;

public class CVAnalysisDTO {
    private List<String> skills;
    private List<String> companies;
    private String experience_summary;
    private String raw_text;

    public CVAnalysisDTO() {
    }

    public CVAnalysisDTO(List<String> skills, List<String> companies, String experience_summary, String raw_text) {
        this.skills = skills;
        this.companies = companies;
        this.experience_summary = experience_summary;
        this.raw_text = raw_text;
    }

    public List<String> getSkills() {
        return skills;
    }

    public void setSkills(List<String> skills) {
        this.skills = skills;
    }

    public List<String> getCompanies() {
        return companies;
    }

    public void setCompanies(List<String> companies) {
        this.companies = companies;
    }

    public String getExperience_summary() {
        return experience_summary;
    }

    public void setExperience_summary(String experience_summary) {
        this.experience_summary = experience_summary;
    }

    public String getRaw_text() {
        return raw_text;
    }

    public void setRaw_text(String raw_text) {
        this.raw_text = raw_text;
    }
}
