# 🎄 Christmas Quiz

A festive, interactive Christmas-themed multiple-choice trivia web application built with **HTML, CSS, and Vanilla JavaScript**.

Created for the **Day 1 Task: Christmas Quiz**.

## ✨ Features

- **12 Festive Multiple-Choice Questions** covering Christmas traditions, movies, music, reindeer, food & drink, literature, history, and global facts.
- **Select & Persist Answers** — choose any option and revisit questions anytime without losing your selections.
- **Free Navigation** — move with **Previous / Next** buttons, jump directly using numbered question pills, or use keyboard shortcuts.
- **Final Score & Holiday Rank** — displays a visual score ring, accuracy percentage, correct/wrong/skipped stats, and a festive title.
- **Answer Breakdown & Fun Facts** — expandable review section showing each question, your pick, the correct answer, and a holiday fun fact.
- **Play Again & Shuffle** — restart immediately with an option to shuffle question order.
- **Festive UI & Effects** — animated snowfall canvas, twinkling fairy lights garland, celebratory confetti burst, and toggleable Web Audio API chimes.
- **Responsive & Accessible** — works smoothly on desktop and mobile screens and respects reduced-motion preferences.

## ⌨️ Keyboard Shortcuts

| Key | Action |
| --- | --- |
| `1` – `4` | Select answer option A – D |
| `←` | Previous question |
| `→` | Next question |

## 📁 Project Structure

```text
christmas-quiz/
├── index.html      # App layout (Welcome, Quiz, and Results screens)
├── style.css       # Festive styling, fairy lights, animations, and responsive layout
├── questions.js    # 12 curated Christmas trivia questions & fun facts
├── script.js       # Quiz logic, navigation, scoring, audio, snowfall & confetti
└── README.md       # Project documentation
```

## 🚀 How to Run Locally

No build step or installation required!

1. Clone or download this repository.
2. Open `index.html` directly in any modern web browser.

*(Optional)* If you prefer a local server:
```bash
python3 -m http.server 8000
```
Then visit `http://localhost:8000`.

## 🌐 Upload to GitHub & Deploy (GitHub Pages)

```bash
git init
git add .
git commit -m "Add Christmas Quiz web app"
git branch -M main
git remote add origin https://github.com/<your-username>/christmas-quiz.git
git push -u origin main
```

To host it live for free:
1. Open your repository on GitHub.
2. Go to **Settings → Pages**.
3. Under **Build and deployment**, select **Deploy from a branch**, choose `main` and `/ (root)`, then click **Save**.

---

Have a Holly Jolly Christmas! 🎅❄️
