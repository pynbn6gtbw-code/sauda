console.log("script.js подключен");

// ===== Данные: разделы каталога — готовы =====
// parentId — id раздела выше; у корня каталога parentId: null
// goods — сколько товаров лежит прямо в разделе
const CATEGORIES = [
  { id: 1, name: "Все товары", goods: 0, parentId: null },
  { id: 2, name: "Одежда", goods: 4, parentId: 1 },
  { id: 3, name: "Электроника", goods: 2, parentId: 1 },
  { id: 4, name: "Мужская", goods: 6, parentId: 2 },
  { id: 5, name: "Женская", goods: 9, parentId: 2 },
  { id: 6, name: "Детская", goods: 5, parentId: 2 },
  { id: 7, name: "Куртки", goods: 3, parentId: 4 },
  { id: 8, name: "Футболки", goods: 12, parentId: 4 },
  { id: 9, name: "Платья", goods: 8, parentId: 5 },
  { id: 10, name: "Смартфоны", goods: 7, parentId: 3 },
  { id: 11, name: "Ноутбуки", goods: 4, parentId: 3 },
  { id: 12, name: "Аксессуары", goods: 2, parentId: 10 },
  { id: 13, name: "Чехлы", goods: 15, parentId: 12 },
  { id: 14, name: "Зарядки", goods: 6, parentId: 12 },
  { id: 15, name: "Зимние куртки", goods: 5, parentId: 7 },
  { id: 16, name: "Пуховики", goods: 3, parentId: 15 },
];
const ROOT_ID = 1; // корень каталога — «Все товары»

// ===== Сломанные записи — понадобятся в шаге 3 =====
// А и Б ссылаются друг на друга, у В раздела с id 99 нет
const BROKEN = [
  { id: 90, name: "Раздел А", goods: 1, parentId: 91 },
  { id: 91, name: "Раздел Б", goods: 1, parentId: 90 },
  { id: 92, name: "Раздел В", goods: 1, parentId: 99 },
];

// ===== Помощники: найти раздел и его подразделы — готово =====
function findCategory(id) {
  return CATEGORIES.find((p) => p.id === id);
}

function childrenOf(id) {
  return CATEGORIES.filter((p) => p.parentId === id);
}

// ===== Состояние =====
const state = { selectedId: 16 }; // выбраны «Пуховики»

// ===== Элементы =====
const statsEl = document.querySelector("#stats");
const selectEl = document.querySelector("#category");
const cardEl = document.querySelector("#card");
const resultEl = document.querySelector("#result");
const pathEl = document.querySelector("#path");
const treeEl = document.querySelector("#tree");
const logBody = document.querySelector("#log");
const toast = document.querySelector("#toast");

// ===== Действия кнопок: заполним по шагам =====
const ACTION_NAMES = {
  level: "Уровень",
  breadcrumbs: "Путь к разделу",
  subcategories: "Подразделы",
  check: "Проверить данные",
  compare: "Рекурсия и цикл",
};
const ACTIONS = {};

function level(id) {
  const category = findCategory(id);
  if (!category) {
    return 0;
  }
  if (category.parentId === null) {
    return 1;
  }
  return 1 + level(category.parentId);
}

ACTIONS.level = () => {
  const category = findCategory(state.selectedId);
  const value = level(state.selectedId);
  showResult(`${category.name}: уровень ${value}`);
  addRow(["уровень", category.name, String(value), "—"]);
  console.log(`level(${state.selectedId}) = ${value}`);
};

function breadcrumbs(id) {
  const category = findCategory(id);
  if (!category) {
    return [];
  }
  if (category.parentId === null) {
    return [category.name];
  }
  const path = breadcrumbs(category.parentId);
  path.push(category.name);
  return path;
}

ACTIONS.breadcrumbs = () => {
  const category = findCategory(state.selectedId);
  const text = breadcrumbs(state.selectedId).join(" / ");
  pathEl.textContent = text;
  showResult(text);
  addRow(["путь", category.name, text, "—"]);
  console.log(text);
};

function checkChain(list, id, depth = 0, visited = new Set()) {
  if (visited.has(id) || depth > list.length) {
    return "цикл";
  }

  const current = list.find((item) => item.id === id);
  if (!current) {
    return "нет раздела выше";
  }

  if (current.parentId === null) {
    return "ок";
  }

  const parent = list.find((item) => item.id === current.parentId);
  if (!parent) {
    return "нет раздела выше";
  }

  visited.add(id);
  return checkChain(list, current.parentId, depth + 1, visited);
}

ACTIONS.check = () => {
  for (const item of BROKEN) {
    const status = checkChain(BROKEN, item.id);
    addRow(["проверка", item.name, status, "—"]);
    console.log(`${item.name}: ${status}`);
  }
  showResult("Проверка данных завершена");
};

function countSubcategories(id) {
  const children = childrenOf(id);
  let total = 0;

  for (const child of children) {
    total += 1 + countSubcategories(child.id);
  }

  return total;
}

ACTIONS.subcategories = () => {
  const category = findCategory(state.selectedId);
  const count = countSubcategories(state.selectedId);
  showResult(`${category.name}: подразделов ${count}`);
  addRow(["подразделы", category.name, String(count), "—"]);
  console.log(`countSubcategories(${state.selectedId}) = ${count}`);
};

function renderBranch(id) {
  const category = findCategory(id);
  if (!category) {
    return null;
  }

  const li = document.createElement("li");
  li.dataset.id = category.id;
  li.textContent = `${category.name} (${category.goods})`;

  const children = childrenOf(category.id);
  if (children.length > 0) {
    const ul = document.createElement("ul");
    for (const child of children) {
      const childLi = renderBranch(child.id);
      if (childLi) {
        ul.append(childLi);
      }
    }
    li.append(ul);
  }

  return li;
}

function renderTree() {
  treeEl.innerHTML = "";
  const rootUl = document.createElement("ul");
  const rootBranch = renderBranch(ROOT_ID);

  if (rootBranch) {
    rootUl.append(rootBranch);
  }

  treeEl.append(rootUl);
  markSelected();
  console.log(`Каталог нарисован: ${CATEGORIES.length} разделов`);
}

function levelCounted(id, counter = { calls: 0 }) {
  counter.calls += 1;
  const category = findCategory(id);
  if (!category) {
    return { level: 0, calls: counter.calls };
  }
  if (category.parentId === null) {
    return { level: 1, calls: counter.calls };
  }
  const parentRes = levelCounted(category.parentId, counter);
  return {
    level: 1 + parentRes.level,
    calls: counter.calls,
  };
}

function levelLoop(id) {
  let current = findCategory(id);
  let lvl = 0;

  while (current) {
    lvl += 1;
    if (current.parentId === null) {
      break;
    }
    current = findCategory(current.parentId);
  }

  return lvl;
}

ACTIONS.compare = () => {
  const category = findCategory(state.selectedId);
  const rec = levelCounted(state.selectedId);
  const loopLvl = levelLoop(state.selectedId);

  showResult(`Ответ один: ${rec.level}. Вызовов: рекурсия ${rec.calls}, цикл 1`);
  addRow(["рекурсия", category.name, String(rec.level), String(rec.calls)]);
  addRow(["цикл", category.name, String(loopLvl), "1"]);
  console.log(`рекурсия: ${rec.level}, вызовов ${rec.calls}; цикл: ${loopLvl}`);
};

// ===== Вывод: карточка, результат, журнал, сообщение — готово =====
function fillSelect() {
  CATEGORIES.forEach((p) => {
    const option = document.createElement("option");
    option.value = p.id;
    option.textContent = `${p.name} (${p.goods})`;
    selectEl.append(option);
  });
  selectEl.value = state.selectedId;
}

function showCard() {
  const p = findCategory(state.selectedId);
  cardEl.textContent = `${p.name}: товаров ${p.goods}`;
}

function showResult(text) {
  resultEl.textContent = text;
}

function addRow(cells) {
  const tr = document.createElement("tr");
  cells.forEach((text) => {
    const td = document.createElement("td");
    td.textContent = text;
    tr.append(td);
  });
  logBody.append(tr);
}

function markSelected() {
  for (const li of treeEl.querySelectorAll("li[data-id]")) {
    const id = Number(li.dataset.id);
    li.classList.toggle("is-selected", id === state.selectedId);
  }
}

let toastTimer = 0;

function showToast(text) {
  toast.textContent = text;
  toast.classList.add("is-visible");
  console.log("Сообщение:", text);
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => {
    toast.classList.remove("is-visible");
  }, 2500);
}

// ===== Выбор раздела: список и клик по каталогу — готово =====
function select(id) {
  state.selectedId = id;
  selectEl.value = id;
  pathEl.textContent = "";
  showCard();
  markSelected();
}

selectEl.addEventListener("change", () => {
  select(Number(selectEl.value));
});

treeEl.addEventListener("click", (event) => {
  const li = event.target.closest("li[data-id]");
  if (li !== null) {
    select(Number(li.dataset.id));
  }
});

// ===== Кнопки: действие — в data-action =====
document.querySelector("#app").addEventListener("click", (event) => {
  const btn = event.target.closest("[data-action]");
  if (btn === null) {
    return;
  }
  const action = btn.dataset.action;
  const handler = ACTIONS[action];
  if (handler === undefined) {
    showToast(`«${ACTION_NAMES[action]}» пока не написано`);
    return;
  }
  handler();
});

// ===== Запуск =====
statsEl.textContent = `Разделов: ${CATEGORIES.length}`;
fillSelect();
showCard();
renderTree();
