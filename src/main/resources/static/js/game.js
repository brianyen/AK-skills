
let answerDisplayEl = document.getElementById("answer-display");
let answerOptionsToggleEl = document.getElementById("answer-options-toggle");
let answerOptionsDropdownEl = document.getElementById("answer-options-dropdown");
let answerOptionsSelectEl = document.getElementById("answer-options-select");
let answerOptionsFilterEl = document.getElementById("answer-options-filter");
let answerOptionsSizeWrapperEl = document.getElementById("answer-options-size-wrapper");

let questionSkillNameDisplayEl = document.getElementById("question-skill-name-display");
let questionIconDisplayEl = document.getElementById("question-icon-display");
let questionDescriptionDisplayEl = document.getElementById("question-description-display");
let questionDescriptionTextEl = document.getElementById("description-text");
let questionNormalDescriptionTextEl = document.getElementById("normal-description-text");
let questionOrangeDescriptionTextEl = document.getElementById("orange-description-text");
let questionDescriptionRangeEl = document.getElementById("description-range");

let questionDescriptionActivationEl = document.getElementById("description-activation-mechanics");
let questionDescriptionActivationTypeEl = document.getElementById("description-activation-type");
let questionDescriptionActivationRegenEl = document.getElementById("description-activation-regen");

let questionDescriptionNumbersEl = document.getElementById("description-numbers");
let questionDescriptionNumbersInitialSpEl = document.getElementById("description-numbers-initial-sp");
let questionDescriptionNumbersSpCostEl = document.getElementById("description-numbers-sp-cost");
let questionDescriptionNumbersDurationEl = document.getElementById("description-numbers-skill-duration");

let answerPopupEl = document.getElementById("answer-popup");
let answerOperatorNameEl = document.getElementById("answer-operator-name-display");
let answerPortraitEl = document.getElementById("answer-portrait-display");
let scoreDisplayEl = document.getElementById("score-display");

let characters = null;
let params = new URLSearchParams(document.location.search);
let mode = params.get("mode") || localStorage.getItem("mode");
localStorage.setItem("mode", mode);
let questionId;
let answerUp = false;

let score = 0;

document.addEventListener("click", (e) => {
    if (!answerOptionsToggleEl.contains(e.target)) {
        answerOptionsSelectEl.classList.add("hidden");
        answerOptionsDropdownEl.classList.remove("open");
    }
})

answerOptionsDropdownEl.addEventListener("click", () => { // make escape close this menu
    if (answerOptionsSelectEl.classList.contains("hidden")) {
        answerOptionsSelectEl.classList.remove("hidden");
        answerOptionsDropdownEl.classList.add('open');
        answerOptionsFilterEl.focus();
    } else {
        answerOptionsSelectEl.classList.add("hidden");
        answerOptionsDropdownEl.classList.remove('open');
    }
})

answerOptionsFilterEl.addEventListener("input", (e) => {
    answerOptionsSelectEl.classList.remove("hidden");
    answerOptionsDropdownEl.classList.add('open');
    answerOptionsFilterEl.focus();
    toMatch = answerOptionsFilterEl.value.toUpperCase();
    for (let option of answerOptionsSelectEl.getElementsByClassName("options-item")) {
        if (normalizeName(option.innerHTML).startsWith(normalizeName(toMatch))) {
            option.classList.remove("hidden");
        } else {
            option.classList.add("hidden");
        }
    }
    if (answerOptionsSelectEl.getElementsByClassName("hidden").length === 
            answerOptionsSelectEl.getElementsByClassName("options-item").length) {
        answerOptionsSelectEl.classList.add("hidden");
    } else {
        answerOptionsSelectEl.classList.remove("hidden");
    }
})

function normalizeName(name) {
    return name.normalize("NFD")
        .replace(/[\u0300-\u036f]/g, "")
        .replace(/[łŁ]/g, "l")
        .replace(/[øØ]/g, "o")
        .replace(/[æÆ]/g, "ae")
        .toUpperCase();
}

function loadCharacters() {
    fetch("/api/characters")
    .then(response => {
        if (!response.ok) {
            throw new Error('Network response was not ok (request char list)');
        }
        return response.json()
    })
    .then(data => {
        characters = data.sort();
        for (let char of characters) {
            let option = document.createElement("div");
            option.className = "options-item";
            option.setAttribute("value", char["id"]);
            option.textContent = char["name"];
            option.addEventListener("click", (e) => {
                submitAnswer(e.target.getAttribute("value"));
                answerOptionsSelectEl.classList.add("hidden");
                answerOptionsFilterEl.textContent = "";
                answerOptionsDropdownEl.classList.remove("open");
            })
            option.tabIndex = 0;
            option.addEventListener('keydown', (e) => {
                if (e.key === "Enter") {
                    e.preventDefault();
                    option.click();
                } else if (e.key === " ") {
                    e.preventDefault();
                }
            })
            option.addEventListener('keyup', (e) => {
                if (e.key === " ") {
                    e.preventDefault();
                    option.click();
                }
            })
            answerOptionsSizeWrapperEl.appendChild(option);
        }
    })
    .catch((error) => console.error("Error:", error));
}

function requestQuestion() {
    if (mode != "icons" && mode != "descriptions") {
        mode = icons;
    }
    fetch(`/api/question?mode=${mode}`)
    .then(response => {
        if (!response.ok) {
            throw new Error('Network response not ok (request question)');
        }
        return response.json()
    })
    .then(data => {
        questionSkillNameDisplayEl.innerHTML = data["name"];
        console.log(data);
        questionId = data["id"];
        if (mode === "icons") {
            displayIcon(data["iconUrl"]);
        } else if (mode === "descriptions") {
            displayDescription(data);
        }
    })
}

function displayIcon(iconUrl) {
    questionDescriptionDisplayEl.classList.add("hidden");
    questionIconDisplayEl.classList.remove("hidden");
    questionDescriptionDisplayEl.innerHTML = "";
    questionIconDisplayEl.src = iconUrl;
}

function displayDescription(description) {
    questionDescriptionDisplayEl.classList.remove("hidden");
    questionIconDisplayEl.classList.add("hidden");

    questionNormalDescriptionTextEl.textContent = description["description"];
    if (description["extraDescription"] === "") {
        questionOrangeDescriptionTextEl.classList.add("invisible");
    } else {
        questionOrangeDescriptionTextEl.textContent = description["extraDescription"];
        questionOrangeDescriptionTextEl.classList.remove("invisible");
    }

    switch (description["activation"]) {
        case "auto":
            questionDescriptionActivationTypeEl.innerHTML = "Auto Trigger";
            break;
        case "manual":
            questionDescriptionActivationTypeEl.innerHTML = "Manual Trigger";
            break;
        case "passive": 
            questionDescriptionActivationTypeEl.innerHTML = "Passive Trigger";
            break;
        default:
            questionDescriptionActivationTypeEl.innerHTML = "N/A";
            break;
    }

    switch (description["type"]) {
        case "automatic":
            questionDescriptionActivationRegenEl.innerHTML = "Auto Recovery";
            questionDescriptionActivationRegenEl.style.backgroundColor = "#5dd15d";
            break;
        case "offensive":
            questionDescriptionActivationRegenEl.innerHTML = "Offensive Recovery";
            questionDescriptionActivationRegenEl.style.backgroundColor = "#ff751a";
            break;
        case "defensive": 
            questionDescriptionActivationRegenEl.innerHTML = "Defensive Recovery";
            questionDescriptionActivationRegenEl.style.backgroundColor = "#fcba03";
            break;
        default:
            questionDescriptionActivationRegenEl.innerHTML = "N/A";
            questionDescriptionActivationRegenEl.style.backgroundColor = "#5a5a5a";
            break;
    }

    questionDescriptionRangeEl.replaceChildren();
    questionDescriptionRangeEl.innerHTML = "";
    if (description["rangeExtension"] === "") {
        questionDescriptionRangeEl.display = "none";
    } else {
        questionDescriptionRangeEl.display = "block";
        let rows = description["rangeExtension"].split("\n");
        for (let row of rows) {
            let r = document.createElement("div");
            r.className = "range-extension-row";
            for (let char of row) {
                let cell = document.createElement("div");
                cell.className = "range-extension-cell";
                switch (char) {
                    case "p":
                        cell.classList.add("range-empty-cell");
                        break;
                    case "s":
                        cell.classList.add("range-self-cell");
                        break;
                    case "r":
                        cell.classList.add("range-cell");
                }
                r.appendChild(cell);
            }
            questionDescriptionRangeEl.appendChild(r);
        }
        console.log(`rows: ${rows}`)
    }

    let initSp = description["initialSp"];
    questionDescriptionNumbersInitialSpEl.innerHTML = (initSp != null && initSp >= 0) ? initSp + " initial SP" : "--";

    let spCost = description["spCost"];
    questionDescriptionNumbersSpCostEl.innerHTML = (spCost != null && spCost >= 0) ? spCost + " SP cost" : "--";

    let duration = description["duration"];
    questionDescriptionNumbersDurationEl.innerHTML = (duration != null && duration >= 0) ? duration + " seconds" : "--";

    questionIconDisplayEl.src = "";
}

function submitAnswer(id) {
    if (answerUp) {
        return;
    }

    answerOptionsFilterEl.value = "";
    answerOptionsFilterEl.dispatchEvent(new Event('input', { bubbles: true }));

    fetch("/api/answer", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ skillId: questionId, characterId: id })
    })
    .then(response => {
        if (!response.ok) {
            throw new Error("Network response not ok (answer sent)");
        }
        return response.json();
    })
    .then(data => {
        console.log(data);
        if (data["portraitUrls"].length < 1) {
            throw new Error("Received no correct answers from server")
        }

        answerOperatorNameEl.innerHTML = data["names"][0];
        answerPortraitEl.src = data["portraitUrls"][0];

        if (answerPortraitEl.complete) {
            imageCallback(data);
        } else {
            answerPortraitEl.addEventListener("load", () => {imageCallback(data)}, { once: true });
            answerPortraitEl.addEventListener("error", () => {console.log("An error occurred loading the image")});
        }
    })
}

function imageCallback(data) {
    answerPopupEl.classList.remove("invisible");
    answerPopupEl.classList.add("show");
    if (data["correct"]) {
        handleCorrectAnswer(data);
    } else {
        handleIncorrectAnswer(data);
    }
}

function handleCorrectAnswer(data) {
    score++;
    scoreDisplayEl.innerHTML = "Current Score: " + score;
    answerUp = true;
    answerPopupEl.classList.add("glow-green");

    setTimeout(() => {
        requestQuestion();
        answerUp = false;
        answerPopupEl.classList.remove("show");
        setTimeout(() => {
            answerPopupEl.classList.add("invisible");
            answerPopupEl.classList.remove("glow-green");
        }, 750)
    }, 2250);
}

function handleIncorrectAnswer(data) {
    // make a nice animation later, make it red
    // also later make it so this has a button where you can hide it i guess
    answerPopupEl.classList.add("glow-red");
    answerDisplayEl.classList.add("hidden");

    for (let el of document.getElementsByClassName("play-button")) {
        el.classList.remove("hidden");
    }

    setTimeout(() => {
        answerUp = false;
        answerPopupEl.classList.remove("show");
        setTimeout(() => {
            answerPopupEl.classList.add("invisible");
            answerPopupEl.classList.remove("glow-red");
        }, 750)
    }, 2250);

    let type = 
    scoreDisplayEl.innerHTML = `Final Score: ${score} ${mode}`;
}

function hideAnswerPopup(askQuestion) {
    
}

loadCharacters();
requestQuestion();