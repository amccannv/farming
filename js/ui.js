import { getGrowthInfo, formatMinutes, plantPatch, harvestPatch } from "./game.js";
import { saveGame } from "./db.js";

export function renderFarm(game) {
  const container = document.getElementById("farm");
  container.innerHTML = "";

  game.patches.forEach(patch => {
    container.appendChild(renderPatch(patch, game));
  });
}

function renderPatch(patch, game) {
  const info = getGrowthInfo(patch);

  const div = document.createElement("div");
  div.className = "patch";

  const svg = createFarmSVG(patch.type, info.progress, info.state);

  const time = document.createElement("p");
  time.textContent = formatMinutes(info.minutesRemaining);

  const button = document.createElement("button");

  if (info.state === "empty") {
    button.textContent = "Plant";
    button.onclick = async () => {
      plantPatch(patch);
      await saveGame(game);
      renderFarm(game);
    };
  }

  if (info.state === "growing") {
    button.textContent = "Growing…";
    button.disabled = true;
  }

  if (info.state === "ready") {
    button.textContent = "Harvest";
    button.onclick = async () => {
      harvestPatch(patch);
      await saveGame(game);
      renderFarm(game);
    };
  }

  div.appendChild(svg);
  div.appendChild(time);
  div.appendChild(button);

  return div;
}

function createFarmSVG(type, progress, state) {
  const size = 120;
  const plantScale = Math.max(0.2, progress);

  const wrapper = document.createElementNS("http://www.w3.org/2000/svg", "svg");
  wrapper.setAttribute("viewBox", "0 0 120 120");
  wrapper.setAttribute("width", size);
  wrapper.setAttribute("height", size);

  wrapper.innerHTML += `
    <ellipse cx="60" cy="100" rx="45" ry="12" fill="#7a5a3a"/>
  `;

  if (type === "herb") wrapper.innerHTML += herbSVG(plantScale);
  if (type === "wood_tree") wrapper.innerHTML += treeSVG(plantScale, "#4f8a3c");
  if (type === "fruit_tree") wrapper.innerHTML += treeSVG(plantScale, "#3c7a4f", true);

  if (state === "ready") {
    wrapper.innerHTML += `
      <circle cx="60" cy="60" r="45"
        fill="rgba(255, 240, 120, 0.25)">
        <animate attributeName="opacity"
          values="0.3;0.6;0.3"
          dur="2s"
          repeatCount="indefinite"/>
      </circle>
    `;
  }

  return wrapper;
}

function herbSVG(scale) {
  const y = 90 - scale * 30;

  return `
    <g transform="translate(60, ${y}) scale(${scale})">
      <g>
        <rect x="-2" y="0" width="4" height="30" fill="#4c8c4a"/>
        <ellipse cx="-10" cy="10" rx="10" ry="6" fill="#6fbf73">
          <animateTransform attributeName="transform"
            type="rotate"
            values="-4 0 10;4 0 10;-4 0 10"
            dur="3s"
            repeatCount="indefinite"/>
        </ellipse>
        <ellipse cx="10" cy="10" rx="10" ry="6" fill="#6fbf73">
          <animateTransform attributeName="transform"
            type="rotate"
            values="4 0 10;-4 0 10;4 0 10"
            dur="3s"
            repeatCount="indefinite"/>
        </ellipse>
      </g>
    </g>
  `;
}

function treeSVG(scale, color, fruit = false) {
  const y = 90 - scale * 50;

  return `
    <g transform="translate(60, ${y}) scale(${scale})">
      <rect x="-4" y="20" width="8" height="25" fill="#6b4f2a"/>
      <circle cx="0" cy="10" r="20" fill="${color}">
        <animateTransform attributeName="transform"
          type="rotate"
          values="-1 0 10;1 0 10;-1 0 10"
          dur="4s"
          repeatCount="indefinite"/>
      </circle>

      ${fruit ? `
        <circle cx="-8" cy="12" r="3" fill="#ff6b6b"/>
        <circle cx="6" cy="5" r="3" fill="#ff6b6b"/>
      ` : ""}
    </g>
  `;
}
