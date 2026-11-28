package com.example.quiz.repository;

import com.example.quiz.model.Skill;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;

import java.util.List;

public interface SkillRepository extends JpaRepository<Skill, String> {

    @Query("select s.id from Skill s")
    List<String> findAllIds();
}