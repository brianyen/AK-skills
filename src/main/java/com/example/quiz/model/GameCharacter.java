package com.example.quiz.model;

import org.springframework.data.domain.Persistable;
import jakarta.persistence.*;

@Entity
public class GameCharacter implements Persistable<String>{

    @Id
    public String id;
    public String name;
    public String portrait;

    @Transient
    private boolean isNew = true;

    protected GameCharacter() {}

    public GameCharacter(String id, String name, String portrait) {
        this.id = id;
        this.name = name;
        this.portrait = id;
    }

    @Override
    public String getId() { return id; }
    public String getName() { return name; }
    public String getPortrait() { return portrait; }

    @Override
    public boolean isNew() { return isNew; }

    @PostLoad
    @PostPersist
    void markNotNew() { this.isNew = false; }
}