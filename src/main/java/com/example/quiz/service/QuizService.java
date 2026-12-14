package com.example.quiz.service;

import com.example.quiz.config.DataLoader;
import com.example.quiz.dto.AnswerResult;
import com.example.quiz.dto.CharacterSummary;
import com.example.quiz.dto.QuestionDto;
import com.example.quiz.model.GameCharacter;
import com.example.quiz.model.Skill;
import com.example.quiz.repository.GameCharacterRepository;
import com.example.quiz.repository.SkillRepository;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.boot.context.event.ApplicationReadyEvent;
import org.springframework.context.event.EventListener;
import org.springframework.data.domain.Sort;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.ArrayList;
import java.util.List;
import java.util.Optional;
import java.util.concurrent.ThreadLocalRandom;

@Service
public class QuizService {

    private static final Logger log = LoggerFactory.getLogger(QuizService.class);

    private final GameCharacterRepository characterRepo;
    private final SkillRepository skillRepo;
    private final ImageUrlService imageUrls;

    private volatile List<String> skillIdCache = List.of();

    public QuizService(GameCharacterRepository characterRepo, SkillRepository skillRepo, ImageUrlService imageUrls) {
        this.characterRepo = characterRepo;
        this.skillRepo = skillRepo;
        this.imageUrls = imageUrls;
    }

    @Transactional(readOnly = true)
    public List<CharacterSummary> getAllCharacters() {
        List<GameCharacter> charList = characterRepo.findAll(Sort.by("name"));
        List<CharacterSummary> out = new ArrayList<>();
        for (GameCharacter c : charList) {
            out.add(new CharacterSummary(c.getId(), c.getName(), imageUrls.url(c.getPortrait())));
        }
        return out;
    }

    @Transactional(readOnly = true)
    public QuestionDto getQuestion(String mode) {
        Optional<Skill> skillQuery = skillRepo.findById(randomSkillId());
        if (skillQuery.isEmpty()) {
            throw new IllegalStateException("Could not generate a skill");
        }
        Skill skill = skillQuery.get();
        if (mode.equals("icons")) {
            return new QuestionDto(skill.getId(), skill.getName(), imageUrls.url(skill.getIcon()));
        } else if (mode.equals("descriptions")) {
            return new QuestionDto(skill.getId(), skill.getName(), skill.getDescription(), skill.getExtraDescription(), skill.getType(), skill.getActivation(),
                    imageUrls.url(skill.getRangeExtension()), skill.getInitialSp(), skill.getSpCost(), skill.getDuration());
        } else {
            throw new IllegalStateException("Question request not accepted");
        }
    }

    @Transactional(readOnly = true)
    public AnswerResult checkAnswer(String skillId, String characterId) {
        List<GameCharacter> matches = skillRepo.findCharactersBySkillId(skillId);
        List<String> portraits = new ArrayList<>();
        List<String> names = new ArrayList<>();
        boolean correct = false;

        for (GameCharacter c : matches) {
            if (c.getId().equals(characterId)) {
                names.add(0, c.getName());
                portraits.add(0, imageUrls.url("portraits/" + c.getPortrait() + ".png"));
                correct = true;
            } else {
                names.add(c.getName());
                portraits.add(imageUrls.url("portraits/" + c.getPortrait() + ".png"));
            }
        }
        return new AnswerResult(correct, portraits, names);
    }

    @EventListener(ApplicationReadyEvent.class)
    public void cacheSkillIds() {
        skillIdCache = List.copyOf(skillRepo.findAllIds());
    }

    private String randomSkillId() {
        List<String> ids = skillIdCache;
        if (ids.isEmpty()) {
            throw new IllegalStateException("Skill data not loaded yet");
        }
        return ids.get(ThreadLocalRandom.current().nextInt(ids.size()));
    }
}