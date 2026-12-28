/*
 * Binary String Divisibility Checker Using DFA (Vanilla JS)
 * Course : BCS503 - Theory of Computation (Assignment 2)
 * Team   : 1BI24CS152 (Prajwal M K) & 1BI24CS153 (Prakhar Kashyap)
 *
 * Strictly simulates the explicit 5-tuple DFA M_k = (Q, Sigma, delta, q0, F)
 * built from delta(q_r, b) = q_{(2*r + b) mod k}. No parseInt(s, 2) % k shortcut.
 */

(function () {
  "use strict";

  const SVG_NS = "http://www.w3.org/2000/svg";

  const SAMPLE_CASES = [
    { k: 2, input: "10110", expected: true },
    { k: 2, input: "10111", expected: false },
    { k: 3, input: "1100", expected: true },
    { k: 3, input: "1001", expected: true },
    { k: 3, input: "1101", expected: false },
    { k: 4, input: "10100", expected: true },
    { k: 5, input: "1010", expected: true },
    { k: 5, input: "1101", expected: false },
    { k: 7, input: "10101", expected: true },
    { k: 7, input: "10000", expected: false },
    { k: 10, input: "10100", expected: true },
    { k: 3, input: "000", expected: true },
  ];

  class BinaryDivisibilityDFA {
    constructor(divisor) {
      if (!Number.isInteger(divisor) || divisor < 1 || divisor > 12) {
        throw new Error("Divisor k must be an integer between 1 and 12 in the web view.");
      }
      this.divisor = divisor;
      this.alphabet = ["0", "1"];
      this.states = Array.from({ length: divisor }, (_, r) => `q${r}`);
      this.startState = "q0";
      this.acceptStates = new Set(["q0"]);
      this.stateRemainder = {};
      this.transitionTable = {};

      for (let r = 0; r < divisor; r += 1) {
        const stateName = `q${r}`;
        this.stateRemainder[stateName] = r;
        this.transitionTable[stateName] = {};
        for (const symbol of this.alphabet) {
          const bit = symbol === "0" ? 0 : 1;
          const nextR = (2 * r + bit) % divisor;
          this.transitionTable[stateName][symbol] = `q${nextR}`;
        }
      }
    }

    delta(state, symbol) {
      return this.transitionTable[state][symbol];
    }

    validateInput(binaryStr) {
      for (let i = 0; i < binaryStr.length; i += 1) {
        const ch = binaryStr[i];
        if (ch !== "0" && ch !== "1") {
          throw new Error(`Invalid character '${ch}' at index ${i}. Only '0' and '1' are allowed.`);
        }
      }
    }

    run(binaryStr, allowEmpty = false) {
      this.validateInput(binaryStr);
      let currentState = this.startState;
      const steps = [];

      for (let i = 0; i < binaryStr.length; i += 1) {
        const symbol = binaryStr[i];
        const nextState = this.delta(currentState, symbol);
        steps.push({
          stepIndex: i + 1,
          currentState,
          symbol,
          nextState,
          remainingInput: binaryStr.slice(i + 1),
        });
        currentState = nextState;
      }

      const inAccept = this.acceptStates.has(currentState);
      const accepted = binaryStr.length === 0 && !allowEmpty ? false : inAccept;

      return {
        divisor: this.divisor,
        inputString: binaryStr,
        startState: this.startState,
        finalState: currentState,
        remainder: this.stateRemainder[currentState],
        accepted,
        allowEmpty,
        steps,
      };
    }
  }

  // DOM References
  const binaryInput = document.getElementById("binaryInput");
  const divisorInput = document.getElementById("divisorInput");
  const allowEmptyCheckbox = document.getElementById("allowEmpty");
  const checkBtn = document.getElementById("checkBtn");
  const stepBtn = document.getElementById("stepBtn");
  const playBtn = document.getElementById("playBtn");
  const resetBtn = document.getElementById("resetBtn");
  const runSuiteBtn = document.getElementById("runSuiteBtn");
  const errorBanner = document.getElementById("errorBanner");
  const verdictCard = document.getElementById("verdictCard");
  const verdictTitle = document.getElementById("verdictTitle");
  const verdictDetail = document.getElementById("verdictDetail");
  const tapeCells = document.getElementById("tapeCells");
  const formalTuple = document.getElementById("formalTuple");
  const transitionTableBody = document.querySelector("#transitionTable tbody");
  const traceTableBody = document.querySelector("#traceTable tbody");
  const sampleTableBody = document.querySelector("#sampleTable tbody");
  const stepCounter = document.getElementById("stepCounter");
  const dfaSvg = document.getElementById("dfaSvg");
  const divisorChips = Array.from(document.querySelectorAll(".chip"));

  let currentDFA = new BinaryDivisibilityDFA(3);
  let lastResult = null;
  let visibleSteps = 0;
  let playTimer = null;

  function stopAutoPlay() {
    if (playTimer !== null) {
      window.clearInterval(playTimer);
      playTimer = null;
    }
    playBtn.textContent = "Auto-Play";
  }

  function showError(msg) {
    errorBanner.textContent = msg;
    errorBanner.hidden = false;
  }

  function clearError() {
    errorBanner.textContent = "";
    errorBanner.hidden = true;
  }

  function createSvgEl(tag, attrs = {}) {
    const el = document.createElementNS(SVG_NS, tag);
    for (const [key, val] of Object.entries(attrs)) {
      el.setAttribute(key, String(val));
    }
    return el;
  }

  function syncDivisorChips(k) {
    divisorChips.forEach((chip) => {
      chip.classList.toggle("active", Number(chip.dataset.k) === k);
    });
  }

  function renderFormalDefinition(dfa) {
    formalTuple.innerHTML = "";
    const entries = [
      ["Q", `{ ${dfa.states.join(", ")} }  (|Q| = ${dfa.states.length})`],
      ["\u03A3", `{ ${dfa.alphabet.join(", ")} }`],
      ["\u03B4", `\u03B4(q\u1D63, b) = q\u208D\u2082\u1D63\u208A\u1D47\u208E mod ${dfa.divisor}`],
      ["q0", dfa.startState],
      ["F", `{ ${Array.from(dfa.acceptStates).join(", ")} }`],
    ];
    entries.forEach(([term, desc]) => {
      const dt = document.createElement("dt");
      dt.textContent = term;
      const dd = document.createElement("dd");
      dd.textContent = desc;
      formalTuple.append(dt, dd);
    });
  }

  function renderTransitionTable(dfa, activeStep = null) {
    transitionTableBody.innerHTML = "";
    dfa.states.forEach((state) => {
      const tr = document.createElement("tr");
      const isActiveRow = activeStep && activeStep.currentState === state;
      if (isActiveRow) tr.classList.add("active-row");

      const tdState = document.createElement("td");
      const prefix = state === dfa.startState ? "\u2192 " : "";
      const suffix = dfa.acceptStates.has(state) ? " *" : "";
      tdState.textContent = `${prefix}${state}${suffix}`;

      const td0 = document.createElement("td");
      td0.textContent = dfa.transitionTable[state]["0"];
      if (isActiveRow && activeStep.symbol === "0") td0.classList.add("active-cell");

      const td1 = document.createElement("td");
      td1.textContent = dfa.transitionTable[state]["1"];
      if (isActiveRow && activeStep.symbol === "1") td1.classList.add("active-cell");

      const tdRole = document.createElement("td");
      tdRole.style.fontFamily = "var(--sans)";
      if (state === dfa.startState && dfa.acceptStates.has(state)) {
        tdRole.textContent = "Start & Accept (rem 0)";
      } else {
        tdRole.textContent = `Remainder ${dfa.stateRemainder[state]}`;
      }

      tr.append(tdState, td0, td1, tdRole);
      transitionTableBody.appendChild(tr);
    });
  }

  function renderTape(inputStr, stepIndex) {
    tapeCells.innerHTML = "";
    if (!inputStr.length) {
      const emptyTag = document.createElement("span");
      emptyTag.className = "badge";
      emptyTag.textContent = "\u03B5 (empty string)";
      tapeCells.appendChild(emptyTag);
      return;
    }

    for (let i = 0; i < inputStr.length; i += 1) {
      const cell = document.createElement("span");
      cell.className = "tape-cell";
      cell.textContent = inputStr[i];
      if (i < stepIndex - 1) cell.classList.add("done");
      else if (i === stepIndex - 1) cell.classList.add("current");
      tapeCells.appendChild(cell);
    }
  }

  function renderTraceTable(result, uptoSteps) {
    traceTableBody.innerHTML = "";
    if (!result) {
      stepCounter.textContent = "Step 0 / 0";
      return;
    }

    const total = result.steps.length;
    stepCounter.textContent = `Step ${uptoSteps} / ${total}`;

    if (total === 0) {
      const tr = document.createElement("tr");
      const td = document.createElement("td");
      td.colSpan = 6;
      td.style.fontFamily = "var(--sans)";
      td.style.color = "var(--muted)";
      td.textContent = "No symbols read: extended transition \u03B4*(q0, \u03B5) = q0.";
      tr.appendChild(td);
      traceTableBody.appendChild(tr);
      return;
    }

    result.steps.slice(0, uptoSteps).forEach((step, idx) => {
      const tr = document.createElement("tr");
      if (idx === uptoSteps - 1) tr.classList.add("active-row");

      const vals = [
        String(step.stepIndex),
        step.currentState,
        step.symbol,
        `\u03B4(${step.currentState}, '${step.symbol}') = ${step.nextState}`,
        step.nextState,
        step.remainingInput || "<end>",
      ];
      vals.forEach((v) => {
        const td = document.createElement("td");
        td.textContent = v;
        tr.appendChild(td);
      });
      traceTableBody.appendChild(tr);
    });
  }

  function renderVerdict(result, uptoSteps) {
    verdictCard.className = "verdict";
    if (!result) {
      verdictCard.classList.add("neutral");
      verdictTitle.textContent = "Ready to simulate";
      verdictDetail.textContent = "Enter a binary string and click Check & Trace.";
      return;
    }

    if (uptoSteps < result.steps.length) {
      const curState = uptoSteps === 0 ? result.startState : result.steps[uptoSteps - 1].nextState;
      verdictCard.classList.add("neutral");
      verdictTitle.textContent = `Simulating... (${uptoSteps} / ${result.steps.length} symbols read)`;
      verdictDetail.textContent = `Current state: ${curState} (remainder ${currentDFA.stateRemainder[curState]} mod ${result.divisor})`;
      return;
    }

    if (result.accepted) {
      verdictCard.classList.add("accept");
      verdictTitle.textContent = `ACCEPTED \u2014 Divisible by ${result.divisor}`;
      verdictDetail.textContent =
        result.inputString === ""
          ? `Empty string accepted under \u03B4*(q0, \u03B5) = q0 \u2208 F.`
          : `Input "${result.inputString}" ended in accepting state ${result.finalState} (remainder 0 mod ${result.divisor}).`;
    } else {
      verdictCard.classList.add("reject");
      verdictTitle.textContent = `REJECTED \u2014 Not Divisible by ${result.divisor}`;
      verdictDetail.textContent =
        result.inputString === ""
          ? `Empty string rejected by default. Toggle the checkbox above to test pure \u03B4*(q0, \u03B5) = q0.`
          : `Input "${result.inputString}" ended in non-accepting state ${result.finalState} (remainder ${result.remainder} mod ${result.divisor}).`;
    }
  }

  function renderDiagram(dfa, activeStateName = "q0", activeEdge = null) {
    dfaSvg.innerHTML = "";
    const k = dfa.divisor;
    const cx = 310;
    const cy = 200;
    const radius = k === 1 ? 0 : k === 2 ? 120 : k <= 4 ? 115 : k <= 8 ? 132 : 148;
    const nodeR = k <= 6 ? 25 : 21;

    // Arrowhead markers
    const defs = createSvgEl("defs");
    const addMarker = (id, color) => {
      const m = createSvgEl("marker", {
        id,
        viewBox: "0 0 10 10",
        refX: "8.5",
        refY: "5",
        markerWidth: "6.5",
        markerHeight: "6.5",
        orient: "auto-start-reverse",
      });
      m.appendChild(createSvgEl("path", { d: "M 0 1 L 10 5 L 0 9 z", fill: color }));
      defs.appendChild(m);
    };
    addMarker("arrow-default", "#64748b");
    addMarker("arrow-active", "#d97706");
    dfaSvg.appendChild(defs);

    // State positions
    const pos = {};
    for (let r = 0; r < k; r += 1) {
      if (k === 1) {
        pos[`q${r}`] = { x: cx, y: cy };
      } else if (k === 2) {
        pos[`q${r}`] = { x: cx + (r === 0 ? -radius : radius), y: cy };
      } else {
        const angle = -Math.PI / 2 + (2 * Math.PI * r) / k;
        pos[`q${r}`] = {
          x: cx + radius * Math.cos(angle),
          y: cy + radius * Math.sin(angle),
        };
      }
    }

    // Group edges sharing (from, to) so labels like "0, 1" combine cleanly
    const edgeMap = new Map();
    dfa.states.forEach((from) => {
      dfa.alphabet.forEach((sym) => {
        const to = dfa.transitionTable[from][sym];
        const key = `${from}->${to}`;
        if (!edgeMap.has(key)) edgeMap.set(key, { from, to, symbols: [] });
        edgeMap.get(key).symbols.push(sym);
      });
    });

    // Draw transitions first
    edgeMap.forEach(({ from, to, symbols }) => {
      const isHighlighted =
        activeEdge &&
        activeEdge.from === from &&
        activeEdge.to === to &&
        symbols.includes(activeEdge.symbol);
      const stroke = isHighlighted ? "#d97706" : "#64748b";
      const marker = isHighlighted ? "url(#arrow-active)" : "url(#arrow-default)";
      const strokeWidth = isHighlighted ? 2.8 : 1.5;
      const labelText = symbols.join(", ");

      if (from === to) {
        const p = pos[from];
        let dirX = p.x - cx;
        let dirY = p.y - cy;
        const mag = Math.hypot(dirX, dirY);
        if (mag < 1) {
          dirX = 0;
          dirY = -1;
        } else {
          dirX /= mag;
          dirY /= mag;
        }
        const perpX = -dirY;
        const perpY = dirX;
        const sx = p.x + dirX * (nodeR - 2) + perpX * 10;
        const sy = p.y + dirY * (nodeR - 2) + perpY * 10;
        const ex = p.x + dirX * (nodeR - 2) - perpX * 10;
        const ey = p.y + dirY * (nodeR - 2) - perpY * 10;
        const c1x = p.x + dirX * (nodeR + 40) + perpX * 26;
        const c1y = p.y + dirY * (nodeR + 40) + perpY * 26;
        const c2x = p.x + dirX * (nodeR + 40) - perpX * 26;
        const c2y = p.y + dirY * (nodeR + 40) - perpY * 26;

        dfaSvg.appendChild(
          createSvgEl("path", {
            d: `M ${sx} ${sy} C ${c1x} ${c1y}, ${c2x} ${c2y}, ${ex} ${ey}`,
            fill: "none",
            stroke,
            "stroke-width": strokeWidth,
            "marker-end": marker,
          })
        );

        const lx = p.x + dirX * (nodeR + 38);
        const ly = p.y + dirY * (nodeR + 38);
        const t = createSvgEl("text", {
          x: lx,
          y: ly + 4,
          "text-anchor": "middle",
          "font-size": 12,
          "font-family": "ui-monospace, Consolas, monospace",
          "font-weight": "700",
          fill: isHighlighted ? "#92400e" : "#1e293b",
        });
        t.textContent = labelText;
        dfaSvg.appendChild(t);
        return;
      }

      const p1 = pos[from];
      const p2 = pos[to];
      const dx = p2.x - p1.x;
      const dy = p2.y - p1.y;
      const dist = Math.hypot(dx, dy) || 1;
      const ux = dx / dist;
      const uy = dy / dist;
      const nx = -uy;
      const ny = ux;
      const hasReverse = edgeMap.has(`${to}->${from}`);
      const curveOffset = hasReverse ? 24 : 0;

      const midX = (p1.x + p2.x) / 2 + nx * curveOffset;
      const midY = (p1.y + p2.y) / 2 + ny * curveOffset;

      const angleStart = Math.atan2(midY - p1.y, midX - p1.x);
      const angleEnd = Math.atan2(p2.y - midY, p2.x - midX);
      const sx = p1.x + Math.cos(angleStart) * nodeR;
      const sy = p1.y + Math.sin(angleStart) * nodeR;
      const ex = p2.x - Math.cos(angleEnd) * (nodeR + 2);
      const ey = p2.y - Math.sin(angleEnd) * (nodeR + 2);

      dfaSvg.appendChild(
        createSvgEl("path", {
          d: `M ${sx} ${sy} Q ${midX} ${midY} ${ex} ${ey}`,
          fill: "none",
          stroke,
          "stroke-width": strokeWidth,
          "marker-end": marker,
        })
      );

      // Quadratic Bezier midpoint at t=0.5
      const lx = 0.25 * sx + 0.5 * midX + 0.25 * ex + nx * (curveOffset >= 0 ? 10 : -10);
      const ly = 0.25 * sy + 0.5 * midY + 0.25 * ey + ny * (curveOffset >= 0 ? 10 : -10);

      const bg = createSvgEl("rect", {
        x: lx - (labelText.length > 1 ? 15 : 8),
        y: ly - 9,
        width: labelText.length > 1 ? 30 : 16,
        height: 16,
        rx: 4,
        fill: "#fcfdff",
        opacity: 0.92,
      });
      dfaSvg.appendChild(bg);

      const label = createSvgEl("text", {
        x: lx,
        y: ly + 3,
        "text-anchor": "middle",
        "font-size": 12,
        "font-family": "ui-monospace, Consolas, monospace",
        "font-weight": "700",
        fill: isHighlighted ? "#92400e" : "#1e293b",
      });
      label.textContent = labelText;
      dfaSvg.appendChild(label);
    });

    // Start arrow pointing into q0
    const q0 = pos.q0;
    dfaSvg.appendChild(
      createSvgEl("line", {
        x1: q0.x - nodeR - 36,
        y1: q0.y,
        x2: q0.x - nodeR - 3,
        y2: q0.y,
        stroke: "#0f294d",
        "stroke-width": 2,
        "marker-end": "url(#arrow-default)",
      })
    );

    // Draw state nodes
    dfa.states.forEach((state) => {
      const p = pos[state];
      const isAccept = dfa.acceptStates.has(state);
      const isActive = state === activeStateName;

      const fill = isActive ? "#fef3c7" : isAccept ? "#dcfce7" : "#ffffff";
      const stroke = isActive ? "#d97706" : isAccept ? "#15803d" : "#1e3a8a";

      dfaSvg.appendChild(
        createSvgEl("circle", {
          cx: p.x,
          cy: p.y,
          r: nodeR,
          fill,
          stroke,
          "stroke-width": isActive ? 3 : 2,
        })
      );

      if (isAccept) {
        dfaSvg.appendChild(
          createSvgEl("circle", {
            cx: p.x,
            cy: p.y,
            r: nodeR - 5,
            fill: "none",
            stroke,
            "stroke-width": 1.6,
          })
        );
      }

      const txt = createSvgEl("text", {
        x: p.x,
        y: p.y + 4,
        "text-anchor": "middle",
        "font-size": 13,
        "font-family": "ui-monospace, Consolas, monospace",
        "font-weight": "700",
        fill: "#0f172a",
      });
      txt.textContent = state;
      dfaSvg.appendChild(txt);
    });
  }

  function refreshView() {
    if (!lastResult) {
      renderFormalDefinition(currentDFA);
      renderTransitionTable(currentDFA, null);
      renderTraceTable(null, 0);
      renderTape(binaryInput.value.trim(), 0);
      renderDiagram(currentDFA, "q0", null);
      renderVerdict(null, 0);
      return;
    }

    const activeStep = visibleSteps > 0 ? lastResult.steps[visibleSteps - 1] : null;
    const activeState = activeStep ? activeStep.nextState : lastResult.startState;
    const activeEdge = activeStep
      ? { from: activeStep.currentState, to: activeStep.nextState, symbol: activeStep.symbol }
      : null;

    renderFormalDefinition(currentDFA);
    renderTransitionTable(currentDFA, activeStep);
    renderTraceTable(lastResult, visibleSteps);
    renderTape(lastResult.inputString, visibleSteps);
    renderDiagram(currentDFA, activeState, activeEdge);
    renderVerdict(lastResult, visibleSteps);
  }

  function computeResult(showFullTrace) {
    stopAutoPlay();
    clearError();
    const k = Number(divisorInput.value);
    const rawInput = binaryInput.value.trim();

    try {
      currentDFA = new BinaryDivisibilityDFA(k);
      syncDivisorChips(k);
      lastResult = currentDFA.run(rawInput, allowEmptyCheckbox.checked);
      visibleSteps = showFullTrace ? lastResult.steps.length : 0;
      refreshView();
      return true;
    } catch (err) {
      showError(err.message);
      return false;
    }
  }

  function renderSampleSuite(runResults = false) {
    sampleTableBody.innerHTML = "";
    SAMPLE_CASES.forEach((tc, idx) => {
      const tr = document.createElement("tr");
      tr.addEventListener("click", () => {
        divisorInput.value = String(tc.k);
        binaryInput.value = tc.input;
        computeResult(true);
      });

      let actualText = "-";
      let finalStateText = "-";
      let statusCell = document.createElement("td");
      statusCell.textContent = "Not run";

      if (runResults) {
        const dfa = new BinaryDivisibilityDFA(tc.k);
        const res = dfa.run(tc.input);
        actualText = res.accepted ? "ACCEPT" : "REJECT";
        finalStateText = res.finalState;
        const passed = res.accepted === tc.expected;
        const pill = document.createElement("span");
        pill.className = passed ? "pill-pass" : "pill-fail";
        pill.textContent = passed ? "PASS" : "FAIL";
        statusCell.textContent = "";
        statusCell.appendChild(pill);
      }

      const cells = [
        String(idx + 1),
        String(tc.k),
        tc.input,
        tc.expected ? "ACCEPT" : "REJECT",
        actualText,
        finalStateText,
      ];
      cells.forEach((text) => {
        const td = document.createElement("td");
        td.textContent = text;
        tr.appendChild(td);
      });
      tr.appendChild(statusCell);
      sampleTableBody.appendChild(tr);
    });
  }

  // Event Listeners
  checkBtn.addEventListener("click", () => computeResult(true));

  stepBtn.addEventListener("click", () => {
    stopAutoPlay();
    if (!lastResult || lastResult.inputString !== binaryInput.value.trim() || lastResult.divisor !== Number(divisorInput.value)) {
      if (!computeResult(false)) return;
    }
    if (visibleSteps < lastResult.steps.length) {
      visibleSteps += 1;
      refreshView();
    }
  });

  playBtn.addEventListener("click", () => {
    if (playTimer !== null) {
      stopAutoPlay();
      return;
    }
    if (!computeResult(false)) return;
    if (lastResult.steps.length === 0) {
      refreshView();
      return;
    }
    playBtn.textContent = "Pause";
    playTimer = window.setInterval(() => {
      if (visibleSteps < lastResult.steps.length) {
        visibleSteps += 1;
        refreshView();
      } else {
        stopAutoPlay();
      }
    }, 650);
  });

  resetBtn.addEventListener("click", () => {
    stopAutoPlay();
    clearError();
    if (lastResult) {
      visibleSteps = 0;
      refreshView();
    }
  });

  divisorChips.forEach((chip) => {
    chip.addEventListener("click", () => {
      divisorInput.value = chip.dataset.k;
      computeResult(true);
    });
  });

  allowEmptyCheckbox.addEventListener("change", () => computeResult(true));
  runSuiteBtn.addEventListener("click", () => renderSampleSuite(true));

  binaryInput.addEventListener("keydown", (e) => {
    if (e.key === "Enter") computeResult(true);
  });

  divisorInput.addEventListener("change", () => computeResult(true));

  // Initial render
  renderSampleSuite(false);
  computeResult(true);
})();
