package com.example.quiz.model;

import org.springframework.data.domain.Persistable;
import jakarta.persistence.*;
import java.util.HashSet;
import java.util.Set;

@Entity
public class Skill implements Persistable<String> {

    @Id
    private String id;
    private String name;

    @Column(length = 2000)
    private String description;

    @Column(length = 2000)
    private String extraDescription;

    private String type;
    private String activation;

    private String rangeExtension;
    private String icon;

    private Double initialSp;
    private Double spCost;
    private Double duration;

    @Transient
    private boolean isNew = true;

    @ManyToMany
    @JoinTable(
            name = "skill_character",
            joinColumns = @JoinColumn(name = "skill_id"),
            inverseJoinColumns = @JoinColumn(name = "character_id")
    )
    private Set<GameCharacter> characters = new HashSet<>();

    protected Skill() {}

    public Skill(
            String id,
            String name,
            String description,
            String extraDescription,
            String type,
            String activation,
            String rangeExtension,
            String icon,
            Double initialSp,
            Double spCost,
            Double duration
    ) {
        this.id = id;
        this.name = name;
        this.description = description;
        this.extraDescription = extraDescription;
        this.type = type;
        this.activation = activation;
        this.rangeExtension = rangeExtension;
        this.icon = "skills/" + id + ".png";
        this.initialSp = initialSp;
        this.spCost = spCost;
        this.duration = duration;
    }

    @Override
    public String getId() { return id; }
    public String getName() { return name; }
    public String getDescription() { return description; }
    public String getExtraDescription() { return extraDescription; }
    public String getIcon() { return icon; }
    public String getType() { return type; }
    public String getActivation() { return activation; }
    public String getRangeExtension() { return rangeExtension; }
    public Double getInitialSp() { return initialSp; }
    public Double getSpCost() { return spCost; }
    public Double getDuration() { return duration; }
    public Set<GameCharacter> getCharacters() { return characters; }

    @Override
    public boolean isNew() { return isNew; }

    @PostLoad
    @PostPersist
    void markNotNew() { this.isNew = false; }
}