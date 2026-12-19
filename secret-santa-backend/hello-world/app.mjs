
import crypto from "node:crypto";

const events = new Map();

const headers = {
    "Content-Type": "application/json",
    "Access-Control-Allow-Origin": "*",
    "Access-Control-Allow-Headers": "Content-Type",
    "Access-Control-Allow-Methods": "OPTIONS,POST"
};

function response(statusCode, data) {
    return {
        statusCode,
        headers,
        body: JSON.stringify(data)
    };
}

export const lambdaHandler = async (event) => {
    if (event.httpMethod === "OPTIONS") {
        return response(200, {});
    }

    try {
        const body = JSON.parse(event.body || "{}");
        const path = event.path || "";

        // Create Secret Santa exchange
        if (path.endsWith("/create")) {
            const { eventName, budget, participants } = body;

            if (!eventName || !budget || !Array.isArray(participants)) {
                return response(400, {
                    message: "Please provide event name, budget and participants."
                });
            }

            const names = participants.map(name => name.trim());

            if (names.length < 2) {
                return response(400, {
                    message: "At least 2 participants are required."
                });
            }

            if (names.some(name => !name)) {
                return response(400, {
                    message: "Participant names cannot be empty."
                });
            }

            if (new Set(names.map(name => name.toLowerCase())).size !== names.length) {
                return response(400, {
                    message: "Duplicate participant names are not allowed."
                });
            }

            const receivers = [...names];

            // Sattolo's algorithm: nobody receives their own name.
            for (let i = receivers.length - 1; i > 0; i--) {
                const j = crypto.randomInt(0, i);
                [receivers[i], receivers[j]] = [receivers[j], receivers[i]];
            }

            const eventId = crypto.randomUUID();
            const assignments = {};

            names.forEach((name, index) => {
                const accessCode = crypto.randomBytes(16).toString("hex");

                assignments[accessCode] = {
                    giver: name,
                    receiver: receivers[index]
                };
            });

            events.set(eventId, {
                eventName,
                budget,
                assignments
            });

            return response(201, {
                message: "Secret Santa exchange created successfully!",
                eventId,
                accessCodes: Object.entries(assignments).map(([code, assignment]) => ({
                    participant: assignment.giver,
                    accessCode: code
                }))
            });
        }

        // Reveal one participant's assignment
        if (path.endsWith("/reveal")) {
            const { eventId, accessCode } = body;

            const secretEvent = events.get(eventId);

            if (!secretEvent) {
                return response(404, {
                    message: "Event not found."
                });
            }

            const assignment = secretEvent.assignments[accessCode];

            if (!assignment) {
                return response(403, {
                    message: "Invalid access code."
                });
            }

            return response(200, {
                message: "Your Secret Santa assignment is ready!",
                recipient: assignment.receiver
            });
        }

        return response(404, {
            message: "Route not found."
        });

    } catch (error) {
        console.error(error);

        return response(500, {
            message: "Something went wrong."
        });
    }
};


   
  