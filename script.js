
function login() {
  const username = document.getElementById("username").value;
  const password = document.getElementById("password").value;
  const role = document.getElementById("role").value;

  if (role === "admin" && username === "admin" && password === "admin123") {
    localStorage.setItem("role", "admin");
    window.location.href = "admin.html";
  } else if (role === "student" && username !== "" && password !== "") {
    localStorage.setItem("role", "student");
    window.location.href = "exam.html";
  } else {
    alert("Invalid login details!");
  }
}


function logout() {
  localStorage.removeItem("role");
  window.location.href = "index.html";
}


function addQuestion() {
  const question = document.getElementById("question").value;
  const a = document.getElementById("optionA").value;
  const b = document.getElementById("optionB").value;
  const c = document.getElementById("optionC").value;
  const correct = document.getElementById("correct").value.toLowerCase();

  if (!question || !a || !b || !c || !correct) {
    alert("Please fill all fields!");
    return;
  }

  const newQ = { question, options: { a, b, c }, correct };
  let questions = JSON.parse(localStorage.getItem("questions")) || [];
  questions.push(newQ);
  localStorage.setItem("questions", JSON.stringify(questions));

  alert("Question added!");
  displayQuestions();

  
  document.getElementById("question").value = "";
  document.getElementById("optionA").value = "";
  document.getElementById("optionB").value = "";
  document.getElementById("optionC").value = "";
  document.getElementById("correct").value = "";
}

function deleteQuestion(index) {
  let questions = JSON.parse(localStorage.getItem("questions")) || [];
  if (confirm("Are you sure you want to delete this question?")) {
    questions.splice(index, 1);
    localStorage.setItem("questions", JSON.stringify(questions));
    displayQuestions();
  }
}

function displayQuestions() {
  const list = document.getElementById("questionList");
  if (!list) return;

  const questions = JSON.parse(localStorage.getItem("questions")) || [];
  list.innerHTML = "";

  questions.forEach((q, i) => {
    list.innerHTML += `
      <li>
        ${i + 1}. ${q.question} (Correct: ${q.correct.toUpperCase()})
        <button onclick="deleteQuestion(${i})" style="margin-left:10px; color:red;">Delete</button>
      </li>
    `;
  });
}


let timer;
let timeLeft = 10 * 60;

function loadExam() {
  const form = document.getElementById("exam-form");
  if (!form) return;

  const questions = JSON.parse(localStorage.getItem("questions")) || [];
  if (questions.length === 0) {
    form.innerHTML = "<p>No questions available. Contact the admin.</p>";
    return;
  }

  form.innerHTML = ""; // Clear before adding
  questions.forEach((q, i) => {
    form.innerHTML += `
      <div class="question">
        <p>${i + 1}. ${q.question}</p>
        <label><input type="radio" name="q${i}" value="a"> ${q.options.a}</label><br>
        <label><input type="radio" name="q${i}" value="b"> ${q.options.b}</label><br>
        <label><input type="radio" name="q${i}" value="c"> ${q.options.c}</label><br>
      </div>
    `;
  });

  timer = setInterval(updateTimer, 1000);
}

function updateTimer() {
  const minutes = Math.floor(timeLeft / 60);
  const seconds = timeLeft % 60;
  document.getElementById('time-left').textContent =
    `${minutes}:${seconds < 10 ? '0' + seconds : seconds}`;

  if (timeLeft > 0) timeLeft--;
  else {
    clearInterval(timer);
    alert('Time is up! Submitting automatically.');
    submitExam();
  }
}

function submitExam() {
  clearInterval(timer);
  const questions = JSON.parse(localStorage.getItem("questions")) || [];
  let score = 0;

  questions.forEach((q, i) => {
    const selected = document.querySelector(`input[name="q${i}"]:checked`);
    if (selected && selected.value === q.correct) score++;
  });

  alert(`Your score: ${score} out of ${questions.length}`);
  window.location.href = "index.html";
}


window.onload = function() {
  const role = localStorage.getItem("role");

  if (window.location.pathname.includes("admin.html")) {
    if (role !== "admin") window.location.href = "index.html";
    displayQuestions();
  }

  if (window.location.pathname.includes("exam.html")) {
    if (role !== "student") window.location.href = "index.html";
    loadExam();
  }
};
