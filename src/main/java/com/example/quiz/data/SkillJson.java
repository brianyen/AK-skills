package com.example.quiz.data;

import java.util.List;

import com.fasterxml.jackson.annotation.JsonProperty;

public record SkillJson(
        String id,
        String name,
        String description,
        @JsonProperty("extra-description")
        String extraDescription,
        String type,
        String activation,
        @JsonProperty ("range-extension")
        String rangeExtension,
        String icon,
        List<String> characters,
        List<Double> attributes
) {}