# fx-991ES PLUS (2nd Edition) — Scientific Calculator Emulator

An independent, browser-based scientific calculator emulator inspired by the CASIO fx-991ES PLUS (2nd edition). Not affiliated with or endorsed by Casio Computer Co., Ltd.

## Features

- **Natural-V.P.A.M. 2D Display (`MthIO`) & Linear Display (`LineIO`)**: Stacked fractions, mixed fractions, radical bars, exponents, logarithms with base, definite integrals, derivatives, summations, and matrix/vector brackets with blinking AST cursor navigation.
- **Exact Symbolic Engine**: BigInt rational arithmetic with automatic GCD reduction, radical simplification (`√8 = 2√2`), `π` multiples (`π/6 + π/3 = π/2`), and exact trigonometric values for special angles.
- **10+2 Digit Formatter**: `Norm 1`, `Norm 2`, `Fix 0–9`, `Sci 0–9`, `Dot`/`Comma`, `ab/c`/`d/c`, `a+bi`/`r∠θ`, DMS, and `ENG` shifting.
- **All 8 Operating Modes**: `COMP`, `CMPLX`, `STAT` (1-VAR + 7 regressions + FREQ + P/Q/R/t normal distributions), `BASE-N` (signed 32-bit DEC/HEX/BIN/OCT + bitwise logic), `EQN` (2×2, 3×3, quadratic, cubic with complex roots), `MATRIX` (up to 3×3), `TABLE` (`f(X)`/`g(X)`), and `VECTOR` (2D/3D).
- **Calculus**: Adaptive Gauss-Kronrod G7-K15 numerical integration, Richardson central-difference differentiation, finite summation, `CALC`, and Newton-Raphson `SOLVE` with secant fallback.
- **40 Scientific Constants (`01–40`) & 40 Metric Conversions (`01–40`)**: Accessible via `SHIFT + 7` (`CONST`), `SHIFT + 8` (`CONV`), or the searchable side drawer.
- **Persistence & History**: Versioned `localStorage` persistence for mode, setup, variables `A–F, X, Y, M`, `Ans`, matrices, vectors, stat rows, solar cover state, and replayable calculation history.
- **Virtual Solar Panel & Contrast Control**: Click the top-right solar panel to toggle a simulated cover; adjust LCD contrast from Setup Page 2.
- **Built-in Self-Tests**: Click **RUN SELF TESTS** to run live checks against the calculation engine.

## Implicit Multiplication & Precedence Note

Following the documented order of operations on ES PLUS calculators, implicit multiplication (e.g., `2π`, `2sin(30)`, `2(3+4)`, `6÷2(1+2)`) binds tighter than explicit `÷` and `×`:
- `6÷2(1+2)` evaluates to `1`
- `6÷2×(1+2)` evaluates to `9`

## Data Sources & Documented Approximations

- **Scientific Constants (01–40)**: CODATA 2006 / fx-991ES PLUS manual table stored as decimal strings.
- **Metric Conversions (01–40)**: NIST SP 811 factors; `°F ↔ °C` use exact affine formulas; `J ↔ cal` (codes 39–40) use the thermochemical calorie (`4.184 J`).
- **Function Registry**: Rather than claiming 417 functions solely from labels, the side drawer displays the exact count of verified entries in `src/data/functionRegistry.ts`.

## Keyboard Shortcuts

- `0–9`, `.`, `+ - * / ^ ( )`: Digits & operators
- `,`: Argument comma
- `!`: Factorial · `%`: Percentage
- `Enter` / `=`: Execute / confirm
- `Backspace` / `Delete`: Delete preceding element
- `Escape`: Clear / cancel / close menu
- `Arrow keys`: AST cursor & menu navigation
- `Shift`: Arm `SHIFT` · `Alt`: Arm `ALPHA`
- `s`, `c`, `t`: `sin`, `cos`, `tan` · `l`, `n`: `log`, `ln` · `r`: `√`
- `p`: `π` · `e`: Euler `e` · `i`: imaginary `i` · `x`: variable `X` · `d`: toggle `S⇔D`

## Running Locally

```bash
npm install
npm run dev
npm run build
npm run lint
```

## Running Automated Tests

```bash
npx tsx --test src/tests/*.test.ts
```
