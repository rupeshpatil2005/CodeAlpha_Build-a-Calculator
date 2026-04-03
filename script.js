const display = document.getElementById("display");
const expression = document.getElementById("expression");
const historyToggle = document.getElementById("historyToggle");
const historyPanel = document.getElementById("historyPanel");
const historyClear = document.getElementById("historyClear");
const historyList = document.getElementById("historyList");

let currentExpression = "";
let history = JSON.parse(localStorage.getItem("calcHistory") || "[]");

renderHistory();

function append(value) {
    if (display.value === "Error") {
        display.value = "";
    }
    display.value += value;
    updateExpression();
}

function clearDisplay() {
    display.value = "";
    expression.textContent = "";
    currentExpression = "";
}

function deleteLast() {
    display.value = display.value.slice(0, -1);
    updateExpression();
}

function updateExpression() {
    const formatted = display.value
        .replace(/\*/g, " × ")
        .replace(/\//g, " ÷ ")
        .replace(/\+/g, " + ")
        .replace(/-/g, " − ")
        .replace(/%/g, " % ");
    expression.textContent = formatted;
}

function calculate() {
    if (!display.value) return;

    const expr = display.value;
    try {
        const result = eval(expr);
        if (result === undefined || result === null || !isFinite(result)) {
            display.value = "Error";
            return;
        }

        const formatted = Number.isInteger(result)
            ? result.toString()
            : parseFloat(result.toFixed(10)).toString();

        const formattedExpr = expr
            .replace(/\*/g, " × ")
            .replace(/\//g, " ÷ ")
            .replace(/\+/g, " + ")
            .replace(/-/g, " − ");

        expression.textContent = formattedExpr + " =";

        addHistory(formattedExpr, formatted);

        display.value = formatted;
        display.classList.add("result-animate");
        setTimeout(() => display.classList.remove("result-animate"), 350);
    } catch {
        display.value = "Error";
        expression.textContent = "";
    }
}

function addHistory(expr, result) {
    history.unshift({ expression: expr, result: result });
    if (history.length > 20) history.pop();
    localStorage.setItem("calcHistory", JSON.stringify(history));
    renderHistory();
}

function renderHistory() {
    if (history.length === 0) {
        historyList.innerHTML = '<p class="history-empty">No calculations yet</p>';
        return;
    }

    historyList.innerHTML = history
        .map(
            (item, i) => `
        <div class="history-item" onclick="useHistory(${i})" title="Click to use this result">
            <div class="hist-expression">${item.expression}</div>
            <div class="hist-result">= ${item.result}</div>
        </div>
    `
        )
        .join("");
}

function useHistory(index) {
    const item = history[index];
    display.value = item.result;
    expression.textContent = item.expression + " =";
}

historyToggle.addEventListener("click", () => {
    historyPanel.classList.toggle("visible");
    historyToggle.classList.toggle("active");
});

historyClear.addEventListener("click", () => {
    history = [];
    localStorage.removeItem("calcHistory");
    renderHistory();
});

document.addEventListener("keydown", function (e) {
    if (e.key === "Enter") {
        e.preventDefault();
        calculate();
        pulseButton("btn-equals");
    } else if (e.key === "Backspace") {
        deleteLast();
        pulseButton("btn-delete");
    } else if (e.key === "Escape") {
        clearDisplay();
        pulseButton("btn-clear");
    } else if (!isNaN(e.key)) {
        append(e.key);
        pulseButton(`btn-${e.key}`);
    } else if (e.key === "+") {
        append("+");
        pulseButton("btn-add");
    } else if (e.key === "-") {
        append("-");
        pulseButton("btn-subtract");
    } else if (e.key === "*") {
        append("*");
        pulseButton("btn-multiply");
    } else if (e.key === "/") {
        e.preventDefault();
        append("/");
        pulseButton("btn-divide");
    } else if (e.key === "%") {
        append("%");
        pulseButton("btn-percent");
    } else if (e.key === ".") {
        append(".");
        pulseButton("btn-dot");
    }
});

function pulseButton(id) {
    const btn = document.getElementById(id);
    if (!btn) return;
    btn.classList.add("key-active");
    setTimeout(() => btn.classList.remove("key-active"), 150);
}