const canvas = document.getElementById("gridCanvas");
const ctx = canvas.getContext("2d");

const ROWS = 10;
const COLS = 10;
const WIDTH = 600;
const HEIGHT = 600;
const CELL = WIDTH / COLS;
const DELAY = 50;

const WHITE = "#ffffff";
const BLACK = "#000000";
const BLUE = "#0000ff";
const GRAY = "#a9a9a9";
const YELLOW = "#ffff00";

let maze = Array.from({ length: ROWS }, () => Array(COLS).fill(0));

let start = null;
let end = null;

function drawGrid() {
    ctx.clearRect(0, 0, WIDTH, HEIGHT);

    for (let j = 0; j < ROWS; j++) {
        for (let i = 0; i < COLS; i++) {

            if (maze[j][i] === 1) ctx.fillStyle = BLACK;
            else if (start && start.x === i && start.y === j) ctx.fillStyle = BLUE;
            else if (end && end.x === i && end.y === j) ctx.fillStyle = YELLOW;
            else ctx.fillStyle = WHITE;

            ctx.fillRect(i * CELL, j * CELL, CELL, CELL);
            ctx.strokeRect(i * CELL, j * CELL, CELL, CELL);
        }
    }
}

drawGrid();

canvas.addEventListener("click", (e) => {
    const rect = canvas.getBoundingClientRect();
    const x = Math.floor((e.clientX - rect.left) / CELL);
    const y = Math.floor((e.clientY - rect.top) / CELL);

    if (!start) {
        start = { x, y };
    } else if (!end) {
        end = { x, y };
    } else {
        maze[y][x] = maze[y][x] === 1 ? 0 : 1;
    }

    drawGrid();
});

async function bfs() {
    if (!start || !end) return;

    let queue = [[start.x, start.y]];
    let visited = Array.from({ length: ROWS }, () => Array(COLS).fill(false));
    visited[start.y][start.x] = true;

    let parent = {};

    const dirs = [[1,0], [-1,0], [0,1], [0,-1]];

    while (queue.length) {
        let [x, y] = queue.shift();

        if (x === end.x && y === end.y) return drawPath(parent);

        for (let [dx, dy] of dirs) {
            let nx = x + dx;
            let ny = y + dy;

            if (nx>=0 && nx<COLS && ny>=0 && ny<ROWS) {
                if (!visited[ny][nx] && maze[ny][nx] === 0) {
                    visited[ny][nx] = true;
                    parent[`${nx},${ny}`] = `${x},${y}`;
                    queue.push([nx, ny]);

                    ctx.fillStyle = GRAY;
                    ctx.fillRect(nx * CELL, ny * CELL, CELL, CELL);
                    ctx.strokeRect(nx * CELL, ny * CELL, CELL, CELL);
                    await sleep(DELAY);
                }
            }
        }
    }
}

async function dfs() {
    if (!start || !end) return;

    let stack = [[start.x, start.y]];
    let visited = Array.from({ length: ROWS }, () => Array(COLS).fill(false));
    visited[start.y][start.x] = true;

    let parent = {};

    const dirs = [[1,0], [-1,0], [0,1], [0,-1]];

    while (stack.length) {
        let [x, y] = stack.pop();

        if (x === end.x && y === end.y) return drawPath(parent);

        for (let [dx, dy] of dirs) {
            let nx = x + dx;
            let ny = y + dy;

            if (nx>=0 && nx<COLS && ny>=0 && ny<ROWS) {
                if (!visited[ny][nx] && maze[ny][nx] === 0) {
                    visited[ny][nx] = true;
                    parent[`${nx},${ny}`] = `${x},${y}`;
                    stack.push([nx, ny]);

                    ctx.fillStyle = GRAY;
                    ctx.fillRect(nx * CELL, ny * CELL, CELL, CELL);
                    ctx.strokeRect(nx * CELL, ny * CELL, CELL, CELL);
                    await sleep(DELAY);
                }
            }
        }
    }
}

async function drawPath(parent) {
    let path = [];
    let cur = `${end.x},${end.y}`;

    while (cur !== `${start.x},${start.y}`) {
        path.push(cur);
        cur = parent[cur];
    }

    for (let p of path.reverse()) {
        let [x, y] = p.split(",").map(Number);
        ctx.fillStyle = YELLOW;
        ctx.fillRect(x * CELL, y * CELL, CELL, CELL);
        ctx.strokeRect(x * CELL, y * CELL, CELL, CELL);
        await sleep(DELAY);
    }
}

function sleep(ms) { return new Promise(r => setTimeout(r, ms)); }

document.getElementById("bfsBtn").onclick = bfs;
document.getElementById("dfsBtn").onclick = dfs;

document.getElementById("clearBtn").onclick = () => {
    maze = Array.from({ length: ROWS }, () => Array(COLS).fill(0));
    drawGrid();
};

document.getElementById("resetBtn").onclick = () => {
    maze = Array.from({ length: ROWS }, () => Array(COLS).fill(0));
    start = null;
    end = null;
    drawGrid();
};
