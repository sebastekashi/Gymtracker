const CAT = {
  Peito: ["Supino reto com barra", "Supino inclinado com halteres", "Supino máquina", "Crucifixo com halteres", "Crossover na polia", "Flexões", "Paralelas (peito)"],
  Costas: ["Puxada na polia alta", "Barra fixa", "Remada com barra", "Remada com halteres", "Remada na polia baixa", "Remada máquina", "Levantamento terra", "Pullover na polia"],
  Ombros: ["Press militar com halteres", "Press de ombros máquina", "Elevações laterais", "Elevações frontais", "Crucifixo inverso", "Face pull", "Encolhimentos"],
  Bíceps: ["Rosca direta com barra", "Rosca alternada com halteres", "Rosca martelo", "Rosca scott", "Rosca na polia"],
  Tríceps: ["Extensão na polia (corda)", "Tríceps francês", "Mergulhos em banco", "Paralelas (tríceps)", "Press fechado"],
  Quadríceps: ["Agachamento livre", "Leg press", "Extensão de pernas", "Agachamento búlgaro", "Hack squat", "Passada"],
  Isquiotibiais: ["Peso morto romeno", "Curl de pernas deitado", "Curl de pernas sentado", "Good morning"],
  Glúteos: ["Hip thrust", "Abdução na máquina", "Kickback na polia"],
  Gémeos: ["Gémeos em pé", "Gémeos sentado"],
  Abdominais: ["Crunch na polia", "Elevação de pernas", "Prancha", "Roda abdominal"]
};

const ALL = Object.entries(CAT).flatMap(([group, exercises]) =>
  exercises.map(name => ({ name, group }))
);

const DEFAULT_STATE = {
  plan: [
    { name: "Treino A – Push", ex: [
      { n: "Supino reto com barra", s: 4, r: "8-10" },
      { n: "Elevações laterais", s: 3, r: "12-15" },
      { n: "Extensão na polia (corda)", s: 3, r: "10-12" }
    ] },
    { name: "Treino B – Pull", ex: [
      { n: "Puxada na polia alta", s: 4, r: "8-10" },
      { n: "Remada com barra", s: 3, r: "8-10" },
      { n: "Rosca direta com barra", s: 3, r: "10-12" }
    ] },
    { name: "Treino C – Pernas", ex: [
      { n: "Agachamento livre", s: 4, r: "6-8" },
      { n: "Peso morto romeno", s: 3, r: "8-10" },
      { n: "Gémeos em pé", s: 4, r: "12-15" }
    ] }
  ],
  logs: {},
  custom: []
};

function validState(value) {
  return value &&
    Array.isArray(value.plan) &&
    value.logs && typeof value.logs === "object" &&
    Array.isArray(value.custom);
}

function loadState() {
  try {
    const saved = localStorage.getItem("ht");
    if (!saved) return structuredClone(DEFAULT_STATE);
    const parsed = JSON.parse(saved);
    return validState(parsed) ? parsed : structuredClone(DEFAULT_STATE);
  } catch {
    return structuredClone(DEFAULT_STATE);
  }
}

let S = loadState();
let tab = "treinar";
let day = 0;
const today = new Date();
let date = [
  today.getFullYear(),
  String(today.getMonth() + 1).padStart(2, "0"),
  String(today.getDate()).padStart(2, "0")
].join("-");

const app = document.querySelector("#app");

function save() {
  try {
    localStorage.setItem("ht", JSON.stringify(S));
  } catch {
    alert("Não foi possível guardar os dados neste navegador.");
  }
}

function esc(value) {
  return String(value).replace(/[&<>"']/g, char => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#039;"
  }[char]));
}

function key() {
  return `${date}|${day}`;
}

function groupFor(name) {
  return ALL.find(exercise => exercise.name === name)?.group || "Custom";
}

function lastLog(name) {
  const dates = Object.keys(S.logs)
    .filter(keyName => keyName.split("|")[0] < date)
    .sort()
    .reverse();

  for (const keyName of dates) {
    const log = S.logs[keyName][name];
    if (log && log.length) return log;
  }
  return null;
}

function dayPicker() {
  return `
    <div class="row">
      <label class="sr-only" for="day-picker">Treino</label>
      <select id="day-picker" data-action="day">
        ${S.plan.map((workout, index) =>
          `<option value="${index}" ${index === day ? "selected" : ""}>${esc(workout.name)}</option>`
        ).join("")}
      </select>
      <label class="sr-only" for="date-picker">Data</label>
      <input id="date-picker" type="date" value="${esc(date)}" data-action="date">
    </div>`;
}

function render() {
  if (tab === "treinar") renderTraining();
  else if (tab === "plano") renderPlan();
  else renderProgress();
}

function renderTraining() {
  if (!S.plan[day]) day = 0;
  const workout = S.plan[day];
  if (!workout) {
    app.innerHTML = "<p>Cria um treino no separador Plano.</p>";
    return;
  }

  const log = S.logs[key()] || {};
  app.innerHTML = `
    <section class="page-intro">
      <div class="intro-copy">
        <span class="eyebrow"><i></i> O TEU TREINO DE HOJE</span>
        <h1>${esc(workout.name)}</h1>
        <p>Um passo de cada vez. Regista o teu progresso.</p>
      </div>
      <div class="intro-stat"><strong>${workout.ex.length.toString().padStart(2, "0")}</strong><span>EXERCÍCIOS</span></div>
    </section>
    <div class="session-controls">${dayPicker()}</div>
    <div class="section-label"><span>PLANO DE TREINO</span><i></i><small>${workout.ex.length} exercícios</small></div>
  ` + workout.ex.map((exercise, exerciseIndex) => {
    const sets = log[exercise.n] || [];
    const previous = lastLog(exercise.n);

    return `
      <div class="card">
        <h3>${esc(exercise.n)}</h3>
        <small>${esc(groupFor(exercise.n))} · ${exercise.s} séries · ${esc(exercise.r)} reps</small>
        ${previous ? `<div class="prev">Último: ${previous.map(set => `${set.reps}×${set.load}kg`).join(" · ")}</div>` : ""}
        ${sets.map((set, setIndex) => `
          <div class="set">
            <small>#${setIndex + 1}</small>
            <label class="sr-only" for="reps-${exerciseIndex}-${setIndex}">Repetições da série ${setIndex + 1}</label>
            <input id="reps-${exerciseIndex}-${setIndex}" type="number" min="0" inputmode="numeric" placeholder="reps"
              value="${esc(set.reps)}" data-action="update" data-exercise="${exerciseIndex}" data-set="${setIndex}" data-field="reps">
            <small>reps</small>
            <label class="sr-only" for="load-${exerciseIndex}-${setIndex}">Carga da série ${setIndex + 1}</label>
            <input id="load-${exerciseIndex}-${setIndex}" type="number" min="0" step="0.5" inputmode="decimal" placeholder="kg"
              value="${esc(set.load)}" data-action="update" data-exercise="${exerciseIndex}" data-set="${setIndex}" data-field="load">
            <small>kg</small>
            <button class="b r" type="button" aria-label="Apagar série ${setIndex + 1}"
              data-action="delete-set" data-exercise="${exerciseIndex}" data-set="${setIndex}">✕</button>
          </div>`).join("")}
        <div class="row">
          <button class="b" type="button" data-action="add-set" data-exercise="${exerciseIndex}">+ Série</button>
        </div>
      </div>`;
  }).join("");
}

function addSet(exerciseIndex) {
  const name = S.plan[day].ex[exerciseIndex].n;
  const session = S.logs[key()] ||= {};
  const sets = session[name] ||= [];
  const reference = sets.at(-1) || (lastLog(name) || []).at(sets.length) || { reps: "", load: "" };
  sets.push({ reps: reference.reps, load: reference.load });
  save();
  render();
}

function updateSet(exerciseIndex, setIndex, field, rawValue) {
  const value = rawValue === "" ? "" : Math.max(0, Number(rawValue));
  if (Number.isFinite(value) || value === "") {
    S.logs[key()][S.plan[day].ex[exerciseIndex].n][setIndex][field] = value;
    save();
  }
}

function renderPlan() {
  app.innerHTML = `
    <section class="page-intro">
      <div class="intro-copy">
        <span class="eyebrow"><i></i> ESTRUTURA DA SEMANA</span>
        <h1>O teu plano</h1>
        <p>Afina os treinos e prepara a tua próxima sessão.</p>
      </div>
      <div class="intro-stat"><strong>${S.plan.length.toString().padStart(2, "0")}</strong><span>TREINOS</span></div>
    </section>
    <div class="section-label"><span>ROTINA DE TREINO</span><i></i><small>${S.plan.length} sessões</small></div>
  ` + S.plan.map((workout, workoutIndex) => `
    <div class="card">
      <div class="row">
        <label class="sr-only" for="workout-${workoutIndex}">Nome do treino</label>
        <input id="workout-${workoutIndex}" class="sp" value="${esc(workout.name)}"
          data-action="workout-name" data-workout="${workoutIndex}">
        <button class="b r" type="button" data-action="delete-workout" data-workout="${workoutIndex}">Apagar</button>
      </div>
      ${workout.ex.map((exercise, exerciseIndex) => `
        <div class="row">
          <b class="sp">${esc(exercise.n)}</b>
          <label class="sr-only" for="sets-${workoutIndex}-${exerciseIndex}">Séries</label>
          <input id="sets-${workoutIndex}-${exerciseIndex}" type="number" min="1" value="${exercise.s}"
            data-action="exercise-sets" data-workout="${workoutIndex}" data-exercise="${exerciseIndex}">
          <small>séries</small>
          <label class="sr-only" for="reps-plan-${workoutIndex}-${exerciseIndex}">Repetições</label>
          <input id="reps-plan-${workoutIndex}-${exerciseIndex}" style="width:70px" value="${esc(exercise.r)}"
            data-action="exercise-reps" data-workout="${workoutIndex}" data-exercise="${exerciseIndex}">
          <small>reps</small>
          <button class="b g" type="button" aria-label="Mover exercício para cima"
            data-action="move-exercise" data-workout="${workoutIndex}" data-exercise="${exerciseIndex}" data-offset="-1">↑</button>
          <button class="b g" type="button" aria-label="Mover exercício para baixo"
            data-action="move-exercise" data-workout="${workoutIndex}" data-exercise="${exerciseIndex}" data-offset="1">↓</button>
          <button class="b r" type="button" aria-label="Remover exercício"
            data-action="delete-exercise" data-workout="${workoutIndex}" data-exercise="${exerciseIndex}">✕</button>
        </div>`).join("")}
      <div class="row">
        <label class="sr-only" for="group-${workoutIndex}">Grupo muscular</label>
        <select id="group-${workoutIndex}" data-action="fill-exercises" data-workout="${workoutIndex}">
          <option value="">Grupo…</option>
          ${Object.keys(CAT).map(group => `<option>${esc(group)}</option>`).join("")}
          <option>Custom</option>
        </select>
        <label class="sr-only" for="exercise-${workoutIndex}">Exercício</label>
        <select id="exercise-${workoutIndex}" class="sp"></select>
        <button class="b" type="button" data-action="add-exercise" data-workout="${workoutIndex}">Adicionar</button>
      </div>
    </div>`).join("") +
    `<button class="b" type="button" data-action="new-workout">+ Novo treino</button>
    <div class="card custom-card">
      <h3>Exercício personalizado</h3>
      <p>Adiciona um exercício à tua biblioteca pessoal.</p>
      <div class="row">
        <label class="sr-only" for="custom-name">Nome do exercício</label>
        <input id="custom-name" placeholder="Nome">
        <button class="b" type="button" data-action="add-custom">Criar</button>
      </div>
    </div>`;
}

function moveExercise(workoutIndex, exerciseIndex, offset) {
  const exercises = S.plan[workoutIndex].ex;
  const destination = exerciseIndex + offset;
  if (destination < 0 || destination >= exercises.length) return;
  [exercises[exerciseIndex], exercises[destination]] =
    [exercises[destination], exercises[exerciseIndex]];
  save();
  render();
}

function renderProgress() {
  const names = [...new Set(Object.values(S.logs).flatMap(log => Object.keys(log)))];
  app.innerHTML = `
    <section class="page-intro">
      <div class="intro-copy">
        <span class="eyebrow"><i></i> CADA SESSÃO CONTA</span>
        <h1>O teu progresso</h1>
        <p>Vê a evolução da tua força ao longo do tempo.</p>
      </div>
      <div class="intro-stat"><strong>${names.length.toString().padStart(2, "0")}</strong><span>EXERCÍCIOS</span></div>
    </section>
    ${names.length ? `
    <div class="section-label"><span>EVOLUÇÃO DE CARGA</span><i></i><small>${names.length} exercícios</small></div>
    <label for="progress-exercise">Exercício</label>
    <select id="progress-exercise" data-action="draw-progress">
      ${names.map(name => `<option>${esc(name)}</option>`).join("")}
    </select>
    <div id="progress-chart" aria-live="polite"></div>
    <div class="row data-actions">
      <button class="b g" type="button" data-action="export">Exportar JSON</button>
      <button class="b g" type="button" data-action="choose-import">Importar</button>
      <label class="sr-only" for="import-file">Ficheiro de dados</label>
      <input id="import-file" type="file" accept="application/json,.json" hidden>
    </div>` : `<div class="card empty-state"><span aria-hidden="true">↗</span><h3>A tua evolução começa aqui</h3><p>Ainda sem registos. Regista séries no separador Treinar para acompanhares os teus resultados.</p></div>`}`;
  if (names.length) drawProgress();
}

function drawProgress() {
  const select = document.querySelector("#progress-exercise");
  if (!select) return;
  const name = select.value;
  const rows = Object.keys(S.logs).sort()
    .filter(keyName => S.logs[keyName][name]?.length)
    .map(keyName => {
      const sets = S.logs[keyName][name];
      const volume = sets.reduce((total, set) =>
        total + (Number(set.reps) || 0) * (Number(set.load) || 0), 0);
      const top = Math.max(...sets.map(set => Number(set.load) || 0));
      return { date: keyName.split("|")[0], sets, volume, top };
    });

  const chartContainer = document.querySelector("#progress-chart");
  chartContainer.innerHTML = `
    <canvas class="chart" role="img" aria-label="Evolução da carga máxima de ${esc(name)}"></canvas>
    ${[...rows].reverse().map(row => `
      <div class="card">
        <b>${esc(row.date)}</b>
        <small> carga máx ${row.top}kg · volume ${row.volume}kg</small><br>
        ${row.sets.map(set => `${esc(set.reps)}×${esc(set.load)}kg`).join(" · ")}
      </div>`).join("")}`;
  drawChart(rows);
}

function drawChart(rows) {
  const canvas = document.querySelector(".chart");
  if (!canvas || !rows.length) return;
  const context = canvas.getContext("2d");
  const rect = canvas.getBoundingClientRect();
  const scale = window.devicePixelRatio || 1;
  canvas.width = rect.width * scale;
  canvas.height = rect.height * scale;
  context.scale(scale, scale);

  const width = rect.width;
  const height = rect.height;
  const padding = 24;
  const values = rows.map(row => row.top);
  const maximum = Math.max(...values, 1);
  const minimum = Math.min(...values);
  const range = Math.max(maximum - minimum, 1);

  context.strokeStyle = "#22c55e";
  context.lineWidth = 3;
  context.beginPath();
  rows.forEach((row, index) => {
    const x = rows.length === 1 ? width / 2 : padding + index * (width - padding * 2) / (rows.length - 1);
    const y = height - padding - ((row.top - minimum) / range) * (height - padding * 2);
    if (index === 0) context.moveTo(x, y);
    else context.lineTo(x, y);
  });
  context.stroke();

  context.fillStyle = "#fbbf24";
  rows.forEach((row, index) => {
    const x = rows.length === 1 ? width / 2 : padding + index * (width - padding * 2) / (rows.length - 1);
    const y = height - padding - ((row.top - minimum) / range) * (height - padding * 2);
    context.beginPath();
    context.arc(x, y, 4, 0, Math.PI * 2);
    context.fill();
  });
}

function exportData() {
  const url = URL.createObjectURL(new Blob([JSON.stringify(S, null, 2)], { type: "application/json" }));
  const link = document.createElement("a");
  link.href = url;
  link.download = "treino.json";
  link.click();
  URL.revokeObjectURL(url);
}

async function importData(file) {
  if (!file) return;
  try {
    const imported = JSON.parse(await file.text());
    if (!validState(imported)) throw new Error("Estrutura inválida");
    S = imported;
    day = 0;
    save();
    render();
  } catch {
    alert("Ficheiro inválido. Usa um exportação JSON criado pela aplicação.");
  }
}

document.querySelectorAll("nav button").forEach(button => {
  button.addEventListener("click", () => {
    tab = button.dataset.tab;
    document.querySelectorAll("nav button").forEach(item => {
      item.classList.toggle("on", item === button);
      if (item === button) item.setAttribute("aria-current", "page");
      else item.removeAttribute("aria-current");
    });
    render();
  });
});

app.addEventListener("change", event => {
  const target = event.target;
  const action = target.dataset.action;

  if (action === "day") {
    day = Number(target.value);
    render();
  } else if (action === "date") {
    date = target.value;
    render();
  } else if (action === "update") {
    updateSet(Number(target.dataset.exercise), Number(target.dataset.set), target.dataset.field, target.value);
  } else if (action === "workout-name") {
    S.plan[Number(target.dataset.workout)].name = target.value;
    save();
  } else if (action === "exercise-sets") {
    S.plan[Number(target.dataset.workout)].ex[Number(target.dataset.exercise)].s =
      Math.max(1, Number(target.value) || 1);
    save();
  } else if (action === "exercise-reps") {
    S.plan[Number(target.dataset.workout)].ex[Number(target.dataset.exercise)].r = target.value;
    save();
  } else if (action === "fill-exercises") {
    const workoutIndex = Number(target.dataset.workout);
    const exerciseSelect = document.querySelector(`#exercise-${workoutIndex}`);
    const exercises = target.value === "Custom" ? S.custom : (CAT[target.value] || []);
    exerciseSelect.innerHTML = exercises.map(name => `<option>${esc(name)}</option>`).join("");
  } else if (action === "draw-progress") {
    drawProgress();
  }
});

app.addEventListener("click", event => {
  const button = event.target.closest("[data-action]");
  if (!button) return;
  const action = button.dataset.action;

  if (action === "add-set") {
    addSet(Number(button.dataset.exercise));
  } else if (action === "delete-set") {
    S.logs[key()][S.plan[day].ex[Number(button.dataset.exercise)].n].splice(Number(button.dataset.set), 1);
    save();
    render();
  } else if (action === "delete-workout") {
    const workoutIndex = Number(button.dataset.workout);
    if (confirm("Apagar treino?")) {
      S.plan.splice(workoutIndex, 1);
      save();
      render();
    }
  } else if (action === "move-exercise") {
    moveExercise(Number(button.dataset.workout), Number(button.dataset.exercise), Number(button.dataset.offset));
  } else if (action === "delete-exercise") {
    S.plan[Number(button.dataset.workout)].ex.splice(Number(button.dataset.exercise), 1);
    save();
    render();
  } else if (action === "add-exercise") {
    const workoutIndex = Number(button.dataset.workout);
    const exerciseSelect = document.querySelector(`#exercise-${workoutIndex}`);
    if (exerciseSelect.value) {
      S.plan[workoutIndex].ex.push({ n: exerciseSelect.value, s: 3, r: "8-12" });
      save();
      render();
    }
  } else if (action === "new-workout") {
    S.plan.push({ name: "Novo treino", ex: [] });
    save();
    render();
  } else if (action === "add-custom") {
    const input = document.querySelector("#custom-name");
    const name = input.value.trim();
    if (name && !S.custom.includes(name)) {
      S.custom.push(name);
      save();
      alert("Criado! Escolhe o grupo 'Custom' para o adicionar.");
    }
  } else if (action === "export") {
    exportData();
  } else if (action === "choose-import") {
    document.querySelector("#import-file").click();
  }
});

app.addEventListener("change", event => {
  if (event.target.id === "import-file") importData(event.target.files[0]);
});

window.addEventListener("resize", () => {
  if (tab === "prog") drawProgress();
});

render();

if ("serviceWorker" in navigator) {
  navigator.serviceWorker.register("./sw.js").catch(() => {});
}
