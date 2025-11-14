📘 GitHub Profile UI – React Project

A React-based UI that displays GitHub profile details along with a Contribution Heatmap generated using the official GitHub GraphQL API.

🚀 Features

GitHub-style Contribution Heatmap (green grid)

Integrated with GitHub GraphQL API

Responsive Profile Layout (Sidebar + Main Content)

Tabs for Repositories, Projects, Packages

Uses Plotly/ECharts for heatmap visualization

Clean and modular React component structure

🛠️ Tech Stack

React (CRA / Vite)

GraphQL Request

Plotly / ECharts

CSS / Flexbox / Grid

GitHub GraphQL API

📦 Installation

Clone the project and install dependencies:

git clone <your_repo_url>
cd <project_folder>
npm install

🔐 Environment Setup

The project requires a GitHub Personal Access Token (PAT) only for contribution graph.

1️⃣ Create environment file

Copy the template:

cp .env.example .env.local

2️⃣ Add your GitHub token

Open .env.local and insert your token:

REACT_APP_GH_TOKEN=ghp_your_token_here


⚠️ GitHub classic tokens work best.
Do NOT commit .env.local.

▶️ Running the Project

Start the local development server:

npm start


Then open:

http://localhost:3000

🌱 Contribution Heatmap API

This project uses GitHub’s GraphQL API:

https://api.github.com/graphql


Query used:

{
  user(login: "USERNAME") {
    contributionsCollection {
      contributionCalendar {
        weeks {
          contributionDays {
            date
            contributionCount
            color
          }
        }
      }
    }
  }
}


If the API fails or token is missing, the project falls back to mock data.

🤝 Contributing

Fork the repo

Create a new branch

Make your changes

Submit a PR

📄 License

This project is open-source and available under the MIT License.

If you want, I can also create:

✅ A professional project banner
✅ Contribution guidelines
✅ GitHub Actions CI config