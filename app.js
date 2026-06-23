const levels = {
  easy: { label: "קל", blanks: 36 },
  medium: { label: "בינוני", blanks: 46 },
  hard: { label: "קשה", blanks: 54 },
};

const baseSolution = [
  [5, 3, 4, 6, 7, 8, 9, 1, 2],
  [6, 7, 2, 1, 9, 5, 3, 4, 8],
  [1, 9, 8, 3, 4, 2, 5, 6, 7],
  [8, 5, 9, 7, 6, 1, 4, 2, 3],
  [4, 2, 6, 8, 5, 3, 7, 9, 1],
  [7, 1, 3, 9, 2, 4, 8, 5, 6],
  [9, 6, 1, 5, 3, 7, 2, 8, 4],
  [2, 8, 7, 4, 1, 9, 6, 3, 5],
  [3, 4, 5, 2, 8, 6, 1, 7, 9],
];

const boardEl = document.querySelector("#board");
const timerEl = document.querySelector("#timer");
const mistakesEl = document.querySelector("#mistakes");
const messageEl = document.querySelector("#message");
const levelEl = document.querySelector("#current-level");
const levelButtons = document.querySelectorAll(".level-btn");

let currentLevel = "easy";
let solution = [];
let puzzle = [];
let entries = [];
let selectedIndex = null;
let mistakes = 0;
let elapsed = 0;
let timerId = null;

function cloneGrid(grid) {
  return grid.map((row) => [...row]);
}

function shuffle(items) {
  const copy = [...items];
  for (let i = copy.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

function generateSolution() {
  let grid = cloneGrid(baseSolution);
  const numberMap = shuffle([1, 2, 3, 4, 5, 6, 7, 8, 9]);

  grid = grid.map((row) => row.map((value) => numberMap[value - 1]));

  for (const band of [0, 3, 6]) {
    const order = shuffle([0, 1, 2]);
    const rows = order.map((offset) => grid[band + offset]);
    grid.splice(band, 3, ...rows);
  }

  for (const stack of [0, 3, 6]) {
    const order = shuffle([0, 1, 2]);
    grid = grid.map((row) => {
      const copy = [...row];
      const values = order.map((offset) => row[stack + offset]);
      copy.splice(stack, 3, ...values);
      return copy;
    });
  }

  if (Math.random() > 0.5) {
    grid = grid[0].map((_, column) => grid.map((row) => row[column]));
  }

  return grid;
}

function createPuzzle(grid, blanks) {
  const next = cloneGrid(grid);
  const positions = shuffle(Array.from({ length: 81 }, (_, index) => index));

  for (let i = 0; i < blanks; i += 1) {
    const row = Math.floor(positions[i] / 9);
    const column = positions[i] % 9;
    next[row][column] = 0;
  }

  return next;
}

function formatTime(seconds) {
  const minutes = String(Math.floor(seconds / 60)).padStart(2, "0");
  const rest = String(seconds % 60).padStart(2, "0");
  return `${minutes}:${rest}`;
}

function startTimer() {
  clearInterval(timerId);
  elapsed = 0;
  timerEl.textContent = formatTime(elapsed);
  timerId = setInterval(() => {
    elapsed += 1;
    timerEl.textContent = formatTime(elapsed);
  }, 1000);
}

function setMessage(text, type = "") {
  messageEl.textContent = text;
  messageEl.className = `message ${type}`.trim();
}

function renderBoard() {
  boardEl.innerHTML = "";
  entries = [];

  for (let row = 0; row < 9; row += 1) {
    for (let column = 0; column < 9; column += 1) {
      const index = row * 9 + column;
      const value = puzzle[row][column];
      const cell = document.createElement("button");
      cell.type = "button";
      cell.className = "cell";
      cell.dataset.index = String(index);
      cell.dataset.row = String(row);
      cell.dataset.column = String(column);
      cell.textContent = value ? String(value) : "";
      cell.setAttribute("aria-label", `שורה ${row + 1}, עמודה ${column + 1}`);

      if (value) {
        cell.classList.add("fixed");
      }

      cell.addEventListener("click", () => selectCell(index));
      boardEl.appendChild(cell);
      entries.push(value);
    }
  }
}

function selectCell(index) {
  selectedIndex = index;
  const selectedValue = entries[index];

  document.querySelectorAll(".cell").forEach((cell) => {
    const cellIndex = Number(cell.dataset.index);
    cell.classList.toggle("selected", cellIndex === index);
    cell.classList.toggle("same-number", Boolean(selectedValue) && entries[cellIndex] === selectedValue);
  });
}

function placeNumber(value) {
  if (selectedIndex === null) {
    setMessage("בחרו תא בלוח כדי להזין מספר.");
    return;
  }

  const row = Math.floor(selectedIndex / 9);
  const column = selectedIndex % 9;
  const cell = document.querySelector(`[data-index="${selectedIndex}"]`);

  if (puzzle[row][column] !== 0) {
    setMessage("אי אפשר לשנות מספרים קבועים.");
    return;
  }

  entries[selectedIndex] = value;
  cell.textContent = value ? String(value) : "";
  cell.classList.remove("invalid");

  if (value && value !== solution[row][column]) {
    mistakes += 1;
    mistakesEl.textContent = String(mistakes);
    cell.classList.add("invalid");
    setMessage("המספר הזה לא מתאים לתא.", "error");
  } else if (value) {
    setMessage("יפה. המשיכו ככה.", "success");
  } else {
    setMessage("התא נמחק.");
  }

  selectCell(selectedIndex);
  checkWin();
}

function checkBoard() {
  let missing = false;
  let wrong = false;

  entries.forEach((value, index) => {
    const row = Math.floor(index / 9);
    const column = index % 9;
    const cell = document.querySelector(`[data-index="${index}"]`);
    cell.classList.remove("invalid");

    if (!value) {
      missing = true;
      return;
    }

    if (value !== solution[row][column]) {
      wrong = true;
      cell.classList.add("invalid");
    }
  });

  if (wrong) {
    setMessage("יש עדיין מספרים שצריך לתקן.", "error");
  } else if (missing) {
    setMessage("יש עוד תאים ריקים.");
  } else {
    finishGame();
  }
}

function addHint() {
  const emptyIndexes = entries
    .map((value, index) => ({ value, index }))
    .filter((item) => item.value === 0)
    .map((item) => item.index);

  if (!emptyIndexes.length) {
    checkBoard();
    return;
  }

  const index = emptyIndexes[Math.floor(Math.random() * emptyIndexes.length)];
  const row = Math.floor(index / 9);
  const column = index % 9;
  entries[index] = solution[row][column];

  const cell = document.querySelector(`[data-index="${index}"]`);
  cell.textContent = String(solution[row][column]);
  cell.classList.remove("invalid");
  selectCell(index);
  setMessage("קיבלתם רמז אחד.", "success");
  checkWin();
}

function checkWin() {
  const solved = entries.every((value, index) => {
    const row = Math.floor(index / 9);
    const column = index % 9;
    return value === solution[row][column];
  });

  if (solved) {
    finishGame();
  }
}

function finishGame() {
  clearInterval(timerId);
  setMessage(`ניצחתם בזמן ${formatTime(elapsed)} עם ${mistakes} טעויות.`, "success");
}

function newGame(level = currentLevel) {
  currentLevel = level;
  solution = generateSolution();
  puzzle = createPuzzle(solution, levels[level].blanks);
  selectedIndex = null;
  mistakes = 0;
  mistakesEl.textContent = "0";
  levelEl.textContent = levels[level].label;
  setMessage("משחק חדש התחיל.");

  levelButtons.forEach((button) => {
    button.classList.toggle("active", button.dataset.level === level);
  });

  renderBoard();
  startTimer();
}

document.querySelector("#new-game").addEventListener("click", () => newGame());
document.querySelector("#check-board").addEventListener("click", checkBoard);
document.querySelector("#hint").addEventListener("click", addHint);

document.querySelectorAll("[data-number]").forEach((button) => {
  button.addEventListener("click", () => placeNumber(Number(button.dataset.number)));
});

levelButtons.forEach((button) => {
  button.addEventListener("click", () => newGame(button.dataset.level));
});

document.addEventListener("keydown", (event) => {
  if (/^[1-9]$/.test(event.key)) {
    placeNumber(Number(event.key));
  }

  if (event.key === "Backspace" || event.key === "Delete" || event.key === "0") {
    placeNumber(0);
  }
});

newGame("easy");
