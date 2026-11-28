let answerOptionsToggleEl = document.getElementById("answer-options-toggle");
let answerOptionsDropdownEl = document.getElementById("answer-options-dropdown");
let answerOptionsSelectEl = document.getElementById("answer-options-select");
let answerOptionsFilterEl = document.getElementById("answer-options-filter");

let skillNameDisplayEl = document.getElementById("skill-name-display");
let iconDisplayEl = document.getElementById("icon-display");
let descriptionDisplayEl = document.getElementById("description-display");

let characters = null;
let params = new URLSearchParams(document.location.search);
let mode = params.get("mode") || localStorage.getItem("mode");
localStorage.setItem("mode", mode);
let questionId;

document.addEventListener("click", (e) => {
    if (!answerOptionsToggleEl.contains(e.target)) {
        answerOptionsSelectEl.style.display = "none";
        answerOptionsDropdownEl.classList.remove("open");
    }
})

answerOptionsDropdownEl.addEventListener("click", () => {
    if (answerOptionsSelectEl.style.display != "block") {
        answerOptionsSelectEl.style.display = "block";
        answerOptionsDropdownEl.classList.toggle('open');
        answerOptionsFilterEl.focus();
    } else {
        answerOptionsSelectEl.style.display = "none";
        answerOptionsDropdownEl.classList.remove('open');
    }
})

answerOptionsFilterEl.addEventListener("input", (e) => {
    toMatch = answerOptionsFilterEl.value.toUpperCase();
    for (let option of answerOptionsSelectEl.getElementsByClassName("options-item")) {
        if (option.getAttribute("value").toUpperCase().startsWith(toMatch)) {
            option.style.display = "block";
        } else {
            option.style.display = "none";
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
        characters = data;
        for (let char of characters) {
            let option = document.createElement("div");
            option.className = "options-item";
            option.setAttribute("value", char["id"]);
            option.textContent = char["name"];
            option.addEventListener("click", (e) => {
                console.log(e.target.getAttribute("value"));
                submitAnswer(e.target.getAttribute("value"));
                answerOptionsSelectEl.style.display = "none";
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
        skillNameDisplayEl.innerHTML = data["name"];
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
    descriptionDisplayEl.style.display = "none";
    iconDisplayEl.style.display = "block";
    iconDisplayEl.src = iconUrl;
}

function displayDescription(description) {
    descriptionDisplayEl.style.display = "block";
    iconDisplayEl.style.display = "none";
    descriptionDisplayEl.innerHTML = description;
}

function submitAnswer(name) {

}

loadCharacters();
requestQuestion();