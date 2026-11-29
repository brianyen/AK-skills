package com.example.quiz.controller;

import com.example.quiz.dto.AnswerRequest;
import com.example.quiz.dto.AnswerResult;
import com.example.quiz.dto.CharacterSummary;
import com.example.quiz.dto.QuestionDto;
import com.example.quiz.service.QuizService;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api")
public class QuizApiController {

    private final QuizService quizService;

    public QuizApiController(QuizService quizService) {
        this.quizService = quizService;
    }

    @GetMapping("/characters")
    public List<CharacterSummary> characters() {
        return quizService.getAllCharacters();
    }

    @GetMapping("/question")
    public QuestionDto questions(@RequestParam(defaultValue = "icons") String mode) {
        return quizService.getQuestion(mode);
    }

    @PostMapping("/answer")
    public AnswerResult answers(@RequestBody() AnswerRequest request) {
        return quizService.checkAnswer(request.skillId(), request.characterId());
    }
}