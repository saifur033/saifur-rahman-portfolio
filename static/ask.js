const question = document.querySelector("#question");
const answers = document.querySelector("#answers");
question.addEventListener("input", () => {
  const words = question.value.toLowerCase().match(/[a-z0-9]+/g) || [];
  const terms = words.filter(
    (w) =>
      ![
        "what",
        "have",
        "you",
        "do",
        "did",
        "in",
        "your",
        "with",
        "about",
        "is",
        "the",
        "experience",
      ].includes(w),
  );
  for (const answer of answers.querySelectorAll("p")) {
    const text = (
      answer.textContent +
      " " +
      answer.dataset.terms
    ).toLowerCase();
    answer.hidden = terms.length > 0 && !terms.some((t) => text.includes(t));
  }
  answers.querySelector("span").hidden =
    !!answers.querySelector("p:not([hidden])");
});
