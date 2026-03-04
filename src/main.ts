import "./style.css";

interface Question {
  text: string;
  choices: string[];
  answer: string;
}

interface TriviaResponse {
  results: {
    question: string;
    correct_answer: string;
    incorrect_answers: string[];
    category: string;
  }[];
}

async function getNewQuestion(): Promise<Question> {
  const response = await fetch(
    "https://opentdb.com/api.php?amount=1&type=multiple",
  );

  const data = (await response.json()) as TriviaResponse;
  const raw = data.results[0];

  return {
    text: raw.question,
    answer: raw.correct_answer,
    choices: [...raw.incorrect_answers, raw.correct_answer].sort(
      () => Math.random() - 0.5,
    ),
  };
}

async function StartQuiz() {
  const appDiv = document.querySelector<HTMLElement>("#app");
  if (!appDiv) return;

  appDiv.innerHTML = "<h1>Laster spørmål...</h1>";

  try {
    const question = await getNewQuestion();

    appDiv.innerHTML = `
  <div class="quiz-container">
    <p><i>Katogori: ${question.text}</i></p>
    <h2>${question.text}</h2>
    <div id="options">
      ${question.choices.map((c) => `<button class="choice-btn">${c}</button>`).join("")}
    </div>
    <p id="feedback"></p>
    <button id ="next-btn" style="display:none">Neste spørsmål</button>
  </div>
  `;

    const buttons = document.querySelectorAll(".choice-btn");
    buttons.forEach((btn) => {
      btn.addEventListener("click", (e) => {
        const clicked = (e.target as HTMLButtonElement).innerText;
        const feedback = document.querySelector<HTMLElement>("#feedback");
        const nextBtn = document.querySelector<HTMLElement>("#next-btn");

        if (feedback && nextBtn) {
          if (clicked === question.answer) {
            feedback.innerText = "Riktig!";
            feedback.style.color = "lightgreen";
          } else {
            feedback.innerText = `Feil! Riktig er: ${question.answer}`;
            feedback.style.color = "red";
          }
          nextBtn.style.display = "block";
        }
      });
    });

    document.querySelector("#next-btn")?.addEventListener("click", StartQuiz);
  } catch (error) {
    console.error(error);
  }
}

StartQuiz();
