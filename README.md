# 🎅 Secret Santa, Sorted

A simple and interactive Secret Santa gift exchange application that makes organising Christmas gifting easier and more exciting!

## 🎄 About the Project

Secret Santa, Sorted allows users to create gift exchange events, add participants, set a gift budget, and generate random Secret Santa assignments.

Each participant receives a unique access code to privately reveal their gift recipient.

The backend is built using AWS Lambda and tested locally using AWS SAM CLI.

## ✨ Features

- Create a Secret Santa event.
- Set an event name and gift budget.
- Add participants to the gift exchange.
- Remove participants before creating the exchange.
- Generate random Secret Santa assignments.
- Prevent participants from receiving their own names.
- Generate unique access codes for participants.
- Reveal assignments using individual access codes.
- Copy event IDs and access codes.
- Responsive and user-friendly interface.

## 🛠️ Technologies Used

**Frontend**
- HTML
- CSS
- JavaScript

**Backend**
- Node.js
- AWS Lambda
- AWS SAM CLI
- Docker

## 📂 Project Structure

```text
Secret-Santa-Sorted/
│
├── index.html
├── style.css
├── script.js
├── .gitignore
│
└── secret-santa-backend/
    ├── template.yaml
    ├── samconfig.toml
    ├── events/
    └── hello-world/
        ├── app.mjs
        ├── package.json
        └── tests/
```

## 🚀 How to Run the Project Locally

### Requirements
- Node.js
- Docker Desktop
- AWS SAM CLI
- Visual Studio Code

### Step 1: Start the backend

Open the terminal and navigate to the backend folder:

```bash
cd secret-santa-backend
```

Build the application:

```bash
sam build
```

Start the local API:

```bash
sam local start-api
```

The backend will run at:

`http://127.0.0.1:3000`

### Step 2: Start the frontend

Open the main project folder in Visual Studio Code.

Open `index.html` using the Live Server extension.

### Step 3: Create an exchange

1. Enter an event name.
2. Set the gift budget.
3. Add at least two participants.
4. Click Create Gift Exchange.
5. Share each participant's access code privately.
6. Participants can enter their access codes to reveal their recipients.

## ☁️ AWS Usage

The backend is implemented as an AWS Lambda function using the AWS SAM template.

AWS SAM CLI and Docker are used to build and run the Lambda function locally for testing.

## ⚠️ Current Limitations

- Event information is stored in memory, so events are lost when the backend runtime restarts.
- Access codes must be distributed privately by the event organiser.
- The application is currently designed for local demonstration and has not been deployed to AWS.

A persistent database and secure access-code delivery can be added in a future version.

## 🔮 Future Improvements

- Integrate a database such as Amazon DynamoDB for persistent event storage.
- Deploy the application to AWS Cloud.
- Implement secure participant notifications.
- Improve the user interface with additional customisation options.

## 👩‍💻 Developer

**Sruthi Goud**

GitHub: [@sruthigoud427](https://github.com/sruthigoud427)

---

Made with ❤️ for Christmas!
