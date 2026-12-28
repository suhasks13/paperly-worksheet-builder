# Paperly

**[Open Paperly](https://suhasks13.github.io/paperly-worksheet-builder/)** in your phone or computer browser. No installation required.

Paperly is a worksheet builder for teachers. Start from a topic, choose a classroom template, or paste lesson notes. Edit the questions in the preview and export a student worksheet and a separate answer key.

## Run a local copy (optional)

Download or clone the repository. Open `index.html` in a browser, or run this command from the project folder if you have Python 3 installed.

```sh
python3 -m http.server 8000
```

While the server is running, open `http://localhost:8000` on the same device. To use Paperly on your phone, open the [live site](https://suhasks13.github.io/paperly-worksheet-builder/).

## Classroom demo

1. Open the **Machine Learning** worksheet or select **Templates → AgriTech Pro** for the crop classification case study.
2. Change **Medium** to **Hard**. The questions now ask students to justify their choices.
3. Select **Answer key** to check correct answers and explanations. Use **Undo** to return to the previous version.
4. Select **Export PDF**. The student worksheet is selected by default. The combined option places the teacher key on separate pages.

## Features

- Choose a grade, one of three difficulty levels and 1–20 questions.
- Combine multiple choice, true or false, fill in the blank and short answer.
- Edit, replace, shuffle, add or remove questions.
- Adjust the title, instructions, name and date fields, score field, illustration and writing lines.
- Save named copies, print or download A4 PDFs.

## How it works

The site runs in the browser using HTML, CSS and JavaScript. It uses built-in question banks, arithmetic generators and rule-based extraction from notes. Unrecognized topics use general review prompts. Add notes for subject-specific questions and review the generated answers before handing out a worksheet.

The draft and saved copies use browser local storage. They stay on the same device and browser profile. Clearing site data removes them.

| File | Purpose |
| --- | --- |
| `index.html`, `style.css` | Responsive interface and print styles |
| `app.js` | Editing, preview controls, history and saved copies |
| `topics.js`, `questions.js` | Templates and question generation |
| `paper.js` | Page layout, SVG preview and PDF export |
| `icons.js`, `assets/` | Icons, illustration, logo, typeface and third-party notices |

## Third-party notices

[Inter](assets/inter-LICENSE.txt) and [Lucide](assets/lucide-LICENSE.txt) are included with their license notices.
