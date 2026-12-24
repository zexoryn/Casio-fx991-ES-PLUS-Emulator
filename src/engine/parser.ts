import { Token, tokenize } from './tokenizer';
import { stackError, syntaxError } from './errors';

/** Parsed expression tree consumed by the evaluator */
export type Expr =
  | { kind: 'num'; raw: string }
  | { kind: 'ident'; name: string }
  | { kind: 'constCode'; code: string }
  | { kind: 'unary'; op: '+' | '-' | 'neg' | 'Not' | 'Neg'; operand: Expr }
  | { kind: 'postfix'; op: '!' | '%' | '⁻¹' | '²' | '³' | '°'; operand: Expr }
  | { kind: 'binary'; op: string; left: Expr; right: Expr; implicit?: boolean }
  | { kind: 'call'; name: string; args: Expr[] }
  | { kind: 'fraction'; num: Expr; den: Expr }
  | { kind: 'mixedFraction'; whole: Expr; num: Expr; den: Expr }
  | { kind: 'nthRoot'; index: Expr; radicand: Expr }
  | { kind: 'logBase'; base: Expr; arg: Expr }
  | { kind: 'integral'; integrand: Expr; lower: Expr; upper: Expr }
  | { kind: 'derivative'; expr: Expr; point: Expr }
  | { kind: 'summation'; expr: Expr; lower: Expr; upper: Expr }
  | { kind: 'conversion'; code: string; operand: Expr }
  | { kind: 'dms'; deg: Expr; min: Expr; sec?: Expr };

const MAX_PARSE_DEPTH = 48;

const PREFIX_FUNCTIONS = new Set([
  'sin',
  'cos',
  'tan',
  'sin⁻¹',
  'cos⁻¹',
  'tan⁻¹',
  'asin',
  'acos',
  'atan',
  'sinh',
  'cosh',
  'tanh',
  'sinh⁻¹',
  'cosh⁻¹',
  'tanh⁻¹',
  'log',
  'ln',
  'Abs',
  'abs',
  '√',
  '∛',
  '10^',
  'e^',
  'Pol',
  'Rec',
  'RanInt#',
  'Rnd',
  'det',
  'Trn',
  'Arg',
  'Conjg',
  'ReP',
  'ImP',
  'Not',
  'Neg',
  'P',
  'Q',
  'R',
  't',
]);

const NULLARY_IDENTIFIERS = new Set(['Ran#']);

function isPrimaryStart(tok: Token): boolean {
  if (tok.type === 'NUMBER') return true;
  if (tok.type === 'LPAREN') return true;
  if (tok.type === 'IDENT') return true;
  if (tok.type === 'TEMPLATE') return true;
  if (tok.type === 'CONST_CODE') return true;
  return false;
}

/**
 * Pratt Parser implementing CASIO fx-991ES PLUS operator precedence:
 *   Lowest → Highest:
 *   10: = (for SOLVE equations)
 *   15: OR, XOR, XNOR
 *   18: AND
 *   20: +, -
 *   30: ×, ÷, Dot (explicit)
 *   35: nPr, nCr
 *   40: unary -, + (note: -2² = -(2²))
 *   50: implicit multiplication (Casio fx-991ES PLUS rule: 6÷2(1+2) = 6÷(2×3) = 1)
 *   60: ∠ (polar complex)
 *   70: ^, ×10^ (right-associative power; scientific notation ×10^)
 *   80: postfix !, %, ⁻¹, ², ³, °, #CONV_XX#
 *   90: prefix functions (sin, cos, √, ...)
 *
 * Explicit note on 6÷2(1+2):
 * The fx-991ES PLUS (1st & 2nd ed. documentation note on "Order of Operations")
 * assigns multiplication with omitted sign (implicit multiplication such as 2π, 2(1+2), A(B))
 * HIGHER precedence than explicit ÷ and × (Wait — ES PLUS actually changed from ES to give
 * 6÷2(1+2) = 1 in ES PLUS, and 6÷2×(1+2) = 9!). We document this in the README & test it explicitly.
 */
class Parser {
  private tokens: Token[];
  private pos = 0;
  private depth = 0;

  constructor(tokens: Token[]) {
    this.tokens = tokens;
  }

  private peek(offset = 0): Token {
    const idx = this.pos + offset;
    return this.tokens[idx] ?? this.tokens[this.tokens.length - 1];
  }

  private consume(): Token {
    const tok = this.peek();
    if (this.pos < this.tokens.length - 1) this.pos++;
    return tok;
  }

  public parse(): Expr {
    if (this.peek().type === 'EOF') {
      throw syntaxError('Empty expression');
    }
    const expr = this.parseExpr(0);
    if (this.peek().type !== 'EOF') {
      // Allow trailing unclosed parens to trigger Syntax ERROR
      if (this.peek().type === 'RPAREN') {
        throw syntaxError('Unexpected closing parenthesis');
      }
      throw syntaxError(`Unexpected token '${this.peek().value}'`);
    }
    return expr;
  }

  private parseExpr(minBp: number): Expr {
    this.depth++;
    if (this.depth > MAX_PARSE_DEPTH) {
      throw stackError('Expression nesting too deep');
    }
    try {
      let left = this.parsePrefix();

      while (true) {
        const tok = this.peek();
        if (tok.type === 'EOF' || tok.type === 'RPAREN' || tok.type === 'COMMA') break;

        // Conversions act as postfix operators: 5 in▸cm
        if (tok.type === 'CONV_CODE') {
          if (80 < minBp) break;
          this.consume();
          left = { kind: 'conversion', code: tok.value, operand: left };
          continue;
        }

        // Postfix operators (!, %, ⁻¹, ², ³, °)
        if (tok.type === 'POSTFIX') {
          const lbp = 80;
          if (lbp < minBp) break;
          const opTok = this.consume();
          if (opTok.value === '°') {
            // Check DMS chain: deg° min° sec°
            if (isPrimaryStart(this.peek())) {
              const minExpr = this.parseExpr(81);
              let secExpr: Expr | undefined;
              if (this.peek().type === 'POSTFIX' && this.peek().value === '°') {
                this.consume();
                if (isPrimaryStart(this.peek())) {
                  secExpr = this.parseExpr(81);
                  if (this.peek().type === 'POSTFIX' && this.peek().value === '°') {
                    this.consume();
                  }
                }
              }
              left = { kind: 'dms', deg: left, min: minExpr, sec: secExpr };
              continue;
            }
          }
          left = {
            kind: 'postfix',
            op: opTok.value as '!' | '%' | '⁻¹' | '²' | '³' | '°',
            operand: left,
          };
          continue;
        }

        // Implicit multiplication (e.g., 2π, 2sin(30), 2(3+4), (2+3)(4+5), 6÷2(1+2))
        if (isPrimaryStart(tok)) {
          // Do not treat `sin cos` incorrectly unless right side is primary
          const lbp = 50;
          const rbp = 51;
          if (lbp < minBp) break;
          const right = this.parseExpr(rbp);
          left = { kind: 'binary', op: '×', left, right, implicit: true };
          continue;
        }

        // Binary operators
        if (tok.type === 'OP') {
          const bp = this.infixBindingPower(tok.value);
          if (!bp) break;
          const [lbp, rbp] = bp;
          if (lbp < minBp) break;
          const opTok = this.consume();
          const right = this.parseExpr(rbp);
          left = { kind: 'binary', op: opTok.value, left, right };
          continue;
        }

        break;
      }

      return left;
    } finally {
      this.depth--;
    }
  }

  private infixBindingPower(op: string): [number, number] | null {
    switch (op) {
      case '=':
        return [10, 11];
      case 'OR':
      case 'XOR':
      case 'XNOR':
        return [15, 16];
      case 'AND':
        return [18, 19];
      case '+':
      case '-':
        return [20, 21];
      case '×':
      case '÷':
      case 'Dot':
        return [30, 31];
      case 'nPr':
      case 'nCr':
        return [35, 36];
      case '∠':
        return [60, 61];
      case '^':
        return [70, 70]; // right-associative
      case '×10^':
        return [72, 72];
      default:
        return null;
    }
  }

  private parsePrefix(): Expr {
    const tok = this.peek();

    if (tok.type === 'EOF') {
      throw syntaxError('Unexpected end of expression');
    }

    if (tok.type === 'NUMBER') {
      this.consume();
      return { kind: 'num', raw: tok.value };
    }

    if (tok.type === 'CONST_CODE') {
      this.consume();
      return { kind: 'constCode', code: tok.value };
    }

    if (tok.type === 'TEMPLATE') {
      this.consume();
      return this.parseTemplate(tok);
    }

    if (tok.type === 'OP' && (tok.value === '+' || tok.value === '-' || tok.value === 'neg')) {
      this.consume();
      // Unary minus binds looser than ^ (so -2^2 = -(2^2)) and tighter than ×/÷
      const operand = this.parseExpr(45);
      return { kind: 'unary', op: tok.value as '+' | '-' | 'neg', operand };
    }

    if (tok.type === 'LPAREN') {
      this.consume();
      const inner = this.parseExpr(0);
      if (this.peek().type === 'RPAREN') {
        this.consume();
      }
      // On Casio, implicit closing parens before EOF are allowed (e.g. sin(30 =)
      else if (this.peek().type !== 'EOF') {
        throw syntaxError('Missing closing parenthesis');
      }
      return inner;
    }

    if (tok.type === 'IDENT') {
      this.consume();
      const name = tok.value;

      if (NULLARY_IDENTIFIERS.has(name)) {
        return { kind: 'call', name, args: [] };
      }

      if (PREFIX_FUNCTIONS.has(name)) {
        if (this.peek().type === 'LPAREN') {
          this.consume();
          const args: Expr[] = [];
          if (this.peek().type !== 'RPAREN') {
            args.push(this.parseExpr(0));
            while (this.peek().type === 'COMMA') {
              this.consume();
              args.push(this.parseExpr(0));
            }
          }
          if (this.peek().type === 'RPAREN') {
            this.consume();
          } else if (this.peek().type !== 'EOF') {
            throw syntaxError('Missing closing parenthesis');
          }
          return { kind: 'call', name, args };
        }
        // Prefix call without parens, e.g. sin 30, √2, √8
        const arg = this.parseExpr(49);
        return { kind: 'call', name, args: [arg] };
      }

      return { kind: 'ident', name };
    }

    throw syntaxError(`Unexpected token '${tok.value}'`);
  }

  private parseTemplate(tok: Token): Expr {
    const parts = tok.parts ?? [];
    const sub = (s: string | undefined): Expr => {
      if (s === undefined || s.trim() === '') {
        throw syntaxError('Incomplete template slot');
      }
      return parseExpression(s);
    };

    switch (tok.value) {
      case 'FRAC':
        return { kind: 'fraction', num: sub(parts[0]), den: sub(parts[1]) };
      case 'MFRAC':
        return {
          kind: 'mixedFraction',
          whole: sub(parts[0]),
          num: sub(parts[1]),
          den: sub(parts[2]),
        };
      case 'NROOT':
        return { kind: 'nthRoot', index: sub(parts[0]), radicand: sub(parts[1]) };
      case 'LOGB':
        return { kind: 'logBase', base: sub(parts[0]), arg: sub(parts[1]) };
      case 'INT':
        return {
          kind: 'integral',
          integrand: sub(parts[0]),
          lower: sub(parts[1]),
          upper: sub(parts[2]),
        };
      case 'DRV':
        return { kind: 'derivative', expr: sub(parts[0]), point: sub(parts[1]) };
      case 'SUM':
        return {
          kind: 'summation',
          expr: sub(parts[0]),
          lower: sub(parts[1]),
          upper: sub(parts[2]),
        };
      default:
        throw syntaxError(`Unknown template '${tok.value}'`);
    }
  }
}

export function parseExpression(input: string): Expr {
  const tokens = tokenize(input);
  const parser = new Parser(tokens);
  return parser.parse();
}
