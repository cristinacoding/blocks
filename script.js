// ---- Configuration ----
const BLOCK_SIZE = 50;
const MOVE_STEP = 10;
const MAX_BLOCKS_PER_INPUT = 100;
let selectedBlock;
let savedBlockObj;

// Each entry describes one direction button:
// - label/className: how it looks
// - axis: which position property it changes ("left" or "top")
// - delta: how much to change it by (and in which direction)
const DIRECTIONS = [
  { label: "^", className: "top", axis: "top", delta: -MOVE_STEP },
  { label: "<", className: "left", axis: "left", delta: -MOVE_STEP },
  { label: ">", className: "right", axis: "left", delta: MOVE_STEP },
  { label: "v", className: "bottom", axis: "top", delta: MOVE_STEP },
];

// ---- DOM references ----
const input = document.querySelector("#amount");
const color = document.querySelector("#color");
const section = document.querySelector("section");
const height = document.querySelector("#height");
const width = document.querySelector("#width");
const btn = document.querySelector("#generate-btn");
const textarea = document.querySelector("#generated-text");

btn.onclick = function () {
  let data = btoa(localStorage.getItem("blocks"));
  textarea.value = location.origin + `?blocks=${data}`;
};

// ---- State ----
let params = new URLSearchParams(document.location.search);
let blocksFromUrl = params.get("blocks"); // is the string "Jonathan"

let blocks = [];
if (blocksFromUrl) {
  blocks = JSON.parse(atob(blocksFromUrl));
} else if (localStorage.getItem("blocks")) {
  blocks = JSON.parse(localStorage.getItem("blocks"));
}

// ---- Persistence ----
function saveBlocks() {
  localStorage.setItem("blocks", JSON.stringify(blocks));
}

// ---- Initial render ----
for (const block of blocks) {
  section.append(renderBlock(block, saveBlocks));
}

// ---- Add new blocks ----
input.oninput = function () {
  const amount = Number(input.value);

  if (amount > MAX_BLOCKS_PER_INPUT) {
    alert("seriously?");
    return;
  }

  for (let i = 0; i < amount; i++) {
    const blockObj = {
      id: crypto.randomUUID(),
      color: color.value,
      position: {
        left: (window.innerWidth - width.value) * Math.random(),
        top: (window.innerHeight - height.value) * Math.random(),
      },
      height: height.value,
      width: width.value,
    };
    blocks.push(blockObj);
    section.append(renderBlock(blockObj, saveBlocks));
  }

  saveBlocks();
};

document.body.onclick = function (event) {
  console.log(event);
  if (selectedBlock) {
      selectedBlock.style.top = event.clientY + "px";
  selectedBlock.style.left = event.clientX + "px";
  savedBlockObj.position.top = event.clientY;
  savedBlockObj.position.left = event.clientX;
  saveBlocks();
  }
};

// ---- Rendering ----
// renderBlock only builds the DOM element and reports that something
// changed via onChange. It doesn't know or care HOW that change gets
// persisted - that's the caller's responsibility.
function renderBlock(savedBlock, onChange) {
  const { id, color: blockColor, position, height = BLOCK_SIZE, width = BLOCK_SIZE } = savedBlock;

  const block = document.createElement("div");
  block.style.width = width + "px";
  block.style.height = height + "px";
  block.style.backgroundColor = blockColor;
  block.style.left = position.left + "px";
  block.style.top = position.top + "px";

  const closeBtn = document.createElement("button");
  closeBtn.innerText = "❌";
  closeBtn.classList.add("close-btn");
  block.appendChild(closeBtn);

  closeBtn.onclick = function () {
    block.remove();
    blocks = blocks.filter((b) => b.id !== id);
    onChange();
  };

  block.onclick = function (event) {
    if (selectedBlock) {
      selectedBlock.classList.remove("selected");
    }
    savedBlockObj = savedBlock;
    selectedBlock = block;
    block.classList.add("selected");
    console.log(event);
    event.stopPropagation();
  };

  for (const dir of DIRECTIONS) {
    const btn = document.createElement("button");
    btn.innerText = dir.label;
    btn.classList.add(dir.className);
    btn.onclick = function (event) {
      event.stopPropagation();
      position[dir.axis] += dir.delta;
      block.style[dir.axis] = position[dir.axis] + "px";
      onChange();
    };
    block.append(btn);
  }

  return block;
}
