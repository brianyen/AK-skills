package com.example.quiz.dto;

import java.util.List;

public record AnswerResult(Boolean correct, List<String> portraitUrls, List<String> names) {}
