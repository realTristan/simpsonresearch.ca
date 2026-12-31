const CELL_SIZE = 20;
const SPLASH_RADIUS = 55;
const SPLASH_REACH = Math.ceil((SPLASH_RADIUS * 2) / CELL_SIZE);
const MAX_SPEED = 16;
const PRESSURE_ROUNDS = 14;

/** How much of the current is left after 1/60 of a second. */
const CURRENT_FADE = 0.975;

/** Slower than this, in pixels per 1/60 of a second, counts as still. */
const STILL = 0.02;

export interface Vector {
  x: number;
  y: number;
}

function limit(speed: number) {
  return Math.min(Math.max(speed, -MAX_SPEED), MAX_SPEED);
}

/**
 * Invisible water over the whole canvas, on a coarse grid. Stirring it makes
 * currents that swirl and die down.
 *
 * Points are in pixels from the middle, and speeds in pixels per 1/60 of a second.
 */
export class Fluid {
  private readonly columns: number;
  private readonly rows: number;
  private speedX: Float32Array;
  private speedY: Float32Array;
  private nextX: Float32Array;
  private nextY: Float32Array;
  private readonly pressure: Float32Array;
  private readonly divergence: Float32Array;

  isStill = true;

  constructor(width: number, height: number) {
    // One extra cell on every side, where the water never moves
    this.columns = Math.ceil(width / CELL_SIZE) + 3;
    this.rows = Math.ceil(height / CELL_SIZE) + 3;

    const cells = this.columns * this.rows;

    this.speedX = new Float32Array(cells);
    this.speedY = new Float32Array(cells);
    this.nextX = new Float32Array(cells);
    this.nextY = new Float32Array(cells);
    this.pressure = new Float32Array(cells);
    this.divergence = new Float32Array(cells);
  }

  /** Drags the water around a point along with it. */
  stir(point: Vector, push: Vector) {
    const middleColumn = this.toColumn(point.x);
    const middleRow = this.toRow(point.y);

    this.isStill = false;

    this.forEachCell((column, row, cell) => {
      const across = column - middleColumn;
      const down = row - middleRow;

      if (Math.max(Math.abs(across), Math.abs(down)) > SPLASH_REACH) {
        return;
      }

      const distance = (Math.hypot(across, down) * CELL_SIZE) / SPLASH_RADIUS;
      const force = Math.exp(-distance * distance);

      this.speedX[cell] = limit(this.speedX[cell] + push.x * force);
      this.speedY[cell] = limit(this.speedY[cell] + push.y * force);
    });
  }

  update(step: number) {
    if (this.isStill) {
      return;
    }

    this.carry(step);
    this.balance();
    this.isStill = this.getTopSpeed() < STILL;

    // Otherwise the last bit of current would hold stars just off their place
    if (this.isStill) {
      this.speedX.fill(0);
      this.speedY.fill(0);
    }
  }

  /** Writes the speed at a point into the result, since it's asked for every star. */
  readSpeed(x: number, y: number, result: Vector) {
    this.readCells(this.toColumn(x), this.toRow(y), result);
  }

  private toColumn(x: number) {
    return x / CELL_SIZE + (this.columns - 1) / 2;
  }

  private toRow(y: number) {
    return y / CELL_SIZE + (this.rows - 1) / 2;
  }

  /** Every cell but the ones on the edge. */
  private forEachCell(
    visit: (column: number, row: number, cell: number) => void,
  ) {
    for (let row = 1; row < this.rows - 1; row++) {
      for (let column = 1; column < this.columns - 1; column++) {
        visit(column, row, row * this.columns + column);
      }
    }
  }

  /** Blends the four nearest cells. */
  private readCells(column: number, row: number, result: Vector) {
    const { columns, rows, speedX, speedY } = this;
    const safeColumn = Math.min(Math.max(column, 0), columns - 1.001);
    const safeRow = Math.min(Math.max(row, 0), rows - 1.001);
    const left = Math.floor(safeColumn);
    const top = Math.floor(safeRow);
    const across = safeColumn - left;
    const down = safeRow - top;
    const cell = top * columns + left;

    const topLeft = (1 - across) * (1 - down);
    const topRight = across * (1 - down);
    const bottomLeft = (1 - across) * down;
    const bottomRight = across * down;

    result.x =
      speedX[cell] * topLeft +
      speedX[cell + 1] * topRight +
      speedX[cell + columns] * bottomLeft +
      speedX[cell + columns + 1] * bottomRight;
    result.y =
      speedY[cell] * topLeft +
      speedY[cell + 1] * topRight +
      speedY[cell + columns] * bottomLeft +
      speedY[cell + columns + 1] * bottomRight;
  }

  /** The water carries its own currents along. */
  private carry(step: number) {
    const fade = CURRENT_FADE ** step;
    const travel = step / CELL_SIZE;
    const speed: Vector = { x: 0, y: 0 };

    this.forEachCell((column, row, cell) => {
      const cameFromColumn = column - this.speedX[cell] * travel;
      const cameFromRow = row - this.speedY[cell] * travel;

      this.readCells(cameFromColumn, cameFromRow, speed);
      this.nextX[cell] = speed.x * fade;
      this.nextY[cell] = speed.y * fade;
    });

    [this.speedX, this.nextX] = [this.nextX, this.speedX];
    [this.speedY, this.nextY] = [this.nextY, this.speedY];
  }

  /** Water can't pile up, so it has to go around. That's what makes it swirl. */
  private balance() {
    const { columns, speedX, speedY, pressure, divergence } = this;

    pressure.fill(0);

    this.forEachCell((column, row, cell) => {
      divergence[cell] =
        (speedX[cell + 1] -
          speedX[cell - 1] +
          speedY[cell + columns] -
          speedY[cell - columns]) /
        2;
    });

    for (let round = 0; round < PRESSURE_ROUNDS; round++) {
      this.forEachCell((column, row, cell) => {
        const around =
          pressure[cell - 1] +
          pressure[cell + 1] +
          pressure[cell - columns] +
          pressure[cell + columns];

        pressure[cell] = (around - divergence[cell]) / 4;
      });
    }

    this.forEachCell((column, row, cell) => {
      speedX[cell] -= (pressure[cell + 1] - pressure[cell - 1]) / 2;
      speedY[cell] -= (pressure[cell + columns] - pressure[cell - columns]) / 2;
    });
  }

  private getTopSpeed() {
    let top = 0;

    this.forEachCell((column, row, cell) => {
      top = Math.max(
        top,
        Math.abs(this.speedX[cell]),
        Math.abs(this.speedY[cell]),
      );
    });

    return top;
  }
}
