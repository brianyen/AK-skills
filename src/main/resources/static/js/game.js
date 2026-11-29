let answerOptionsToggleEl = document.getElementById("answer-options-toggle");
let answerOptionsDropdownEl = document.getElementById("answer-options-dropdown");
let answerOptionsSelectEl = document.getElementById("answer-options-select");
let answerOptionsFilterEl = document.getElementById("answer-options-filter");

let questionSkillNameDisplayEl = document.getElementById("question-skill-name-display");
let questionIconDisplayEl = document.getElementById("question-icon-display");
let questionDescriptionDisplayEl = document.getElementById("question-description-display");

let answerPopupEl = document.getElementById("answer-popup");
let answerOperatorNameEl = document.getElementById("answer-operator-name-display");
let answerPortraitEl = document.getElementById("answer-portrait-display");

let characters = null;
let params = new URLSearchParams(document.location.search);
let mode = params.get("mode") || localStorage.getItem("mode");
localStorage.setItem("mode", mode);
let questionId;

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
        if (option.getAttribute("value").toUpperCase().startsWith(toMatch)) {
            option.classList.remove("hidden");
        } else {
            option.classList.add("hidden");
        }
    }
})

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
                console.log(e.target.getAttribute("value"));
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
            answerOptionsSelectEl.appendChild(option);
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
            displayDescription(data["description"]);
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
    questionDescriptionDisplayEl.innerHTML = description;
    questionIconDisplayEl.src = "";
}

function submitAnswer(id) {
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
        answerPopupEl.classList.remove("hidden");
        console.log(data);
        if (data["portraitUrls"].length < 1) {
            throw new Error("Received no correct answers from server")
        }
        answerPortraitEl.src = data["portraitUrls"][0];
        answerOperatorNameEl.innerHTML = data["names"][0];
        if (data["correct"]) {
            handleCorrectAnswer(data);
        } else {
            handleIncorrectAnswer(data);
        }
    })
}

function handleCorrectAnswer(data) {
    // make a nice animation later, make it green
    // also later make it so this has a button where you can hide it i guess

    setTimeout(() => {
        answerPopupEl.classList.add("hidden");
        score++;
        requestQuestion();
        console.log("current score: " + score);
    }, 3000);
}

function handleIncorrectAnswer(data) {
    // make a nice animation later, make it red
    // also later make it so this has a button where you can hide it i guess
    console.log("final score: " + score);

    for (let el of document.getElementsByClassName("play-button")) {
        el.classList.remove("hidden");
    }
}

loadCharacters();
requestQuestion();