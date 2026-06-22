(function () {
    "use strict";

    // --- Shared display utilities ---

    const display = document.getElementById("display");
    let lastResult = false;

    function getDisplayValue() {
        return display.value;
    }

    function setDisplayValue(value) {
        display.value = value;
    }

    function resetLastResult() {
        lastResult = false;
    }

    // --- Core calculator operations ---

    function appendToDisplay(value) {
        if (lastResult) {
            setDisplayValue("");
            resetLastResult();
        }
        setDisplayValue(getDisplayValue() + value);
    }

    function clearDisplay() {
        setDisplayValue("");
        resetLastResult();
    }

    function backspace() {
        setDisplayValue(getDisplayValue().slice(0, -1));
        resetLastResult();
    }

    function calculate() {
        try {
            var result = eval(getDisplayValue());
            setDisplayValue(Number.isInteger(result) ? result : result.toFixed(8));
            lastResult = true;
        } catch (_) {
            setDisplayValue("Error");
            lastResult = true;
        }
    }

    // --- Button definitions (data-driven to eliminate repetitive HTML) ---

    var BUTTONS = [
        { label: "C",   value: null,            css: "clear",    action: "clear"     },
        { label: "(",   value: "(",             css: "operator"                      },
        { label: ")",   value: ")",             css: "operator"                      },
        { label: "\u00F7", value: "/",          css: "operator"                      },

        { label: "7",   value: "7"                                                   },
        { label: "8",   value: "8"                                                   },
        { label: "9",   value: "9"                                                   },
        { label: "\u00D7", value: "*",          css: "operator"                      },

        { label: "4",   value: "4"                                                   },
        { label: "5",   value: "5"                                                   },
        { label: "6",   value: "6"                                                   },
        { label: "-",   value: "-",             css: "operator"                      },

        { label: "1",   value: "1"                                                   },
        { label: "2",   value: "2"                                                   },
        { label: "3",   value: "3"                                                   },
        { label: "+",   value: "+",             css: "operator"                      },

        { label: "0",   value: "0"                                                   },
        { label: ".",   value: "."                                                   },
        { label: "\u221A", value: "Math.sqrt(", css: "operator"                      },
        { label: "=",   value: null,            css: "equals",   action: "calculate" },

        { label: "sin", value: "Math.sin(",     css: "operator"                      },
        { label: "cos", value: "Math.cos(",     css: "operator"                      },
        { label: "tan", value: "Math.tan(",     css: "operator"                      },
        { label: "\u03C0", value: "Math.PI",    css: "operator"                      },

        { label: "x^n", value: "Math.pow(",     css: "operator"                      },
        { label: "ln",  value: "Math.log(",     css: "operator"                      },
        { label: "log", value: "Math.log10(",   css: "operator"                      },
        { label: "e",   value: "Math.E",        css: "operator"                      },
    ];

    // --- Shared button-creation utility ---

    function createButton(def) {
        var btn = document.createElement("button");
        btn.textContent = def.label;
        if (def.css) {
            btn.className = def.css;
        }
        btn.dataset.action = def.action || "append";
        if (def.value !== null && def.value !== undefined) {
            btn.dataset.value = def.value;
        }
        return btn;
    }

    function renderButtons(container) {
        BUTTONS.forEach(function (def) {
            container.appendChild(createButton(def));
        });
    }

    // --- Event delegation (single handler instead of per-button onclick) ---

    function handleButtonClick(event) {
        var btn = event.target.closest("button");
        if (!btn) return;

        var action = btn.dataset.action;
        if (action === "clear") {
            clearDisplay();
        } else if (action === "calculate") {
            calculate();
        } else {
            appendToDisplay(btn.dataset.value);
        }
    }

    // --- Keyboard support (shared key-to-action map) ---

    var KEY_MAP = {
        Enter:     calculate,
        Escape:    clearDisplay,
        Backspace: backspace,
    };

    function isAppendableKey(key) {
        return (key >= "0" && key <= "9") ||
               key === "." || key === "+" || key === "-" ||
               key === "*" || key === "/" ||
               key === "(" || key === ")";
    }

    function handleKeyDown(event) {
        var handler = KEY_MAP[event.key];
        if (handler) {
            handler();
        } else if (isAppendableKey(event.key)) {
            appendToDisplay(event.key);
        }
    }

    // --- Initialisation ---

    var buttonsContainer = document.querySelector(".buttons");
    renderButtons(buttonsContainer);
    buttonsContainer.addEventListener("click", handleButtonClick);
    document.addEventListener("keydown", handleKeyDown);
})();
