package com.example.quiz.dto;

public record QuestionDto(
        String id,
        String name,
        String iconUrl,
        String description,
        String type,
        String activation,
        String rangeExtension,
        Double initialSp,
        Double spCost,
        Double duration
) {
    public QuestionDto(String id, String name, String iconUrl) {
        this(id, name, iconUrl, null, null, null, null, null, null, null);
    }

    public QuestionDto(String id, String name, String description, String type, String activation,
                       String rangeExtension, Double initialSp, Double spCost, Double duration) {
        this(id, name, null, description, type, activation, rangeExtension, initialSp, spCost, duration);
    }
}
