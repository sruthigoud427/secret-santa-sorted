// Backend API URL
const API_URL = "http://127.0.0.1:3000";

// Get HTML elements
const santaForm = document.getElementById("santaForm");
const eventName = document.getElementById("eventName");
const budget = document.getElementById("budget");
const participant = document.getElementById("participant");
const addButton = document.getElementById("addButton");
const participantList = document.getElementById("participantList");
const message = document.getElementById("message");

const privateSection = document.getElementById("privateSection");
const accessCodeInput = document.getElementById("accessCodeInput");
const revealButton = document.getElementById("revealButton");
const revealResult = document.getElementById("revealResult");

const eventDetails = document.getElementById("eventDetails");
const eventIdDisplay = document.getElementById("eventIdDisplay");
const copyEventId = document.getElementById("copyEventId");
const accessCodeList = document.getElementById("accessCodeList");

let participants = [];
let eventId = "";
let accessCodes = {};

// Reset previous exchange
function resetExchange() {
    eventId = "";
    accessCodes = {};

    privateSection.style.display = "none";
    eventDetails.style.display = "none";

    revealResult.textContent = "";
    accessCodeInput.value = "";

    eventIdDisplay.textContent = "";
    accessCodeList.innerHTML = "";
}

// Add participant
addButton.addEventListener("click", function () {

    const name = participant.value.trim();

    if (name === "") {
        message.textContent = "Please enter a participant name.";
        return;
    }

    const exists = participants.some(
        person => person.toLowerCase() === name.toLowerCase()
    );

    if (exists) {
        message.textContent = "This participant is already added.";
        return;
    }

    participants.push(name);

    resetExchange();
    displayParticipants();

    participant.value = "";
    message.textContent = name + " added successfully!";
});

// Display participants
function displayParticipants() {

    participantList.innerHTML = "";

    participants.forEach(function (name, index) {

        const li = document.createElement("li");

        const nameText = document.createElement("span");
        nameText.textContent = name;

        const removeButton = document.createElement("button");
        removeButton.textContent = "Remove";
        removeButton.type = "button";

        removeButton.style.background = "#b32635";
        removeButton.style.color = "white";
        removeButton.style.marginLeft = "15px";

        removeButton.addEventListener("click", function () {

            participants.splice(index, 1);

            resetExchange();
            displayParticipants();

            message.textContent = name + " removed successfully!";
        });

        li.appendChild(nameText);
        li.appendChild(removeButton);

        participantList.appendChild(li);
    });

    if (participants.length === 0) {
        participantList.innerHTML = "<li>No participants added yet.</li>";
    }
}

// Display generated Event ID and access codes
function displayEventDetails(data) {

    eventIdDisplay.textContent = data.eventId;

    accessCodeList.innerHTML = "";

    data.accessCodes.forEach(function (item) {

        const card = document.createElement("div");
        card.className = "access-card";

        const name = document.createElement("strong");
        name.textContent = "Participant: " + item.participant;

        const row = document.createElement("div");
        row.className = "access-code-row";

        const codeDisplay = document.createElement("span");
        codeDisplay.className = "access-code";

        // Hide the access code initially
        codeDisplay.textContent = "••••••••••••••••••••••••••••••••";

        let isVisible = false;

        const toggleButton = document.createElement("button");
        toggleButton.type = "button";
        toggleButton.className = "toggle-code";
        toggleButton.textContent = "👁️";
        toggleButton.title = "Show or hide access code";
        toggleButton.setAttribute("aria-label", "Show access code");

        toggleButton.addEventListener("click", function () {

            isVisible = !isVisible;

            if (isVisible) {
                codeDisplay.textContent = item.accessCode;
                toggleButton.textContent = "🙈";
                toggleButton.setAttribute("aria-label", "Hide access code");
            } else {
                codeDisplay.textContent = "••••••••••••••••••••••••••••••••";
                toggleButton.textContent = "👁️";
                toggleButton.setAttribute("aria-label", "Show access code");
            }
        });

        const copyButton = document.createElement("button");
        copyButton.type = "button";
        copyButton.className = "copy-code";
        copyButton.textContent = "Copy";

        copyButton.addEventListener("click", async function () {

            try {
                await navigator.clipboard.writeText(item.accessCode);
                copyButton.textContent = "Copied!";

                setTimeout(function () {
                    copyButton.textContent = "Copy";
                }, 2000);

            } catch (error) {
                alert("Unable to copy. Please reveal and copy the code manually.");
            }
        });

        row.appendChild(codeDisplay);
        row.appendChild(toggleButton);
        row.appendChild(copyButton);

        card.appendChild(name);
        card.appendChild(row);

        accessCodeList.appendChild(card);
    });

    eventDetails.style.display = "block";
}

// Copy Event ID
copyEventId.addEventListener("click", async function () {

    try {
        await navigator.clipboard.writeText(eventId);

        copyEventId.textContent = "Copied!";

        setTimeout(function () {
            copyEventId.textContent = "Copy";
        }, 2000);

    } catch (error) {
        alert("Unable to copy Event ID. Please copy it manually.");
    }
});

// Create Secret Santa exchange using AWS Lambda
santaForm.addEventListener("submit", async function (event) {

    event.preventDefault();

    const eventTitle = eventName.value.trim();
    const giftBudget = Number(budget.value);

    if (!eventTitle) {
        message.textContent = "Please enter an event name.";
        return;
    }

    if (participants.length < 2) {
        message.textContent = "Add at least 2 participants!";
        return;
    }

    if (giftBudget <= 0) {
        message.textContent = "Enter a valid gift budget.";
        return;
    }

    message.textContent = "Creating your Secret Santa exchange...";

    try {

        const response = await fetch(API_URL + "/create", {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({
                eventName: eventTitle,
                budget: giftBudget,
                participants: participants
            })
        });

        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.message || "Unable to create exchange.");
        }

        eventId = data.eventId;
        accessCodes = {};

        data.accessCodes.forEach(function (item) {
            accessCodes[item.participant] = item.accessCode;
        });

        // Display Event ID and participant access codes
        displayEventDetails(data);

        

        privateSection.style.display = "block";
        revealResult.textContent = "";

        message.textContent =
            "Gift exchange created successfully!";

    } catch (error) {

        console.error(error);

        message.textContent =
            "Error: " + error.message;
    }
});

// Reveal assignment using AWS Lambda and unique access code
revealButton.addEventListener("click", async function () {

    const accessCode = accessCodeInput.value.trim();

    if (accessCode === "") {
    revealResult.className = "error";
    revealResult.textContent =
        "Please enter your unique access code!";
    return;
}

    if (!eventId) {
        revealResult.textContent =
            "Please create the exchange again.";
        return;
    }

    revealResult.className = "";
revealResult.textContent =
    "Verifying your access code...";

    try {

        const response = await fetch(API_URL + "/reveal", {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({
                eventId: eventId,
                accessCode: accessCode
            })
        });

        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.message ||
                "Invalid access code.");
        }

        revealResult.className = "success";
revealResult.textContent =
    "🎁 Your Secret Santa recipient is: " +
    data.recipient;

    } catch (error) {

    console.error(error);

    revealResult.className = "error";

    revealResult.textContent =
        "Error: " + error.message;
}
});