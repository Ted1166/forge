// forge/src/tools/calculator.ts

// ── Safe math evaluator ───────────────────────────────────────────────────────

export function calculator(expression: string): string {
  try {
    // Replace common math constants and functions
    const sanitized = expression
      .replace(/\bpi\b/gi, String(Math.PI))
      .replace(/\be\b/g, String(Math.E))
      .replace(/\bsqrt\(/g, "Math.sqrt(")
      .replace(/\bsin\(/g, "Math.sin(")
      .replace(/\bcos\(/g, "Math.cos(")
      .replace(/\btan\(/g, "Math.tan(")
      .replace(/\blog\(/g, "Math.log10(")
      .replace(/\bln\(/g, "Math.log(")
      .replace(/\babs\(/g, "Math.abs(")
      .replace(/\bfloor\(/g, "Math.floor(")
      .replace(/\bceil\(/g, "Math.ceil(")
      .replace(/\bround\(/g, "Math.round(")
      .replace(/\bmin\(/g, "Math.min(")
      .replace(/\bmax\(/g, "Math.max(")
      .replace(/\bpow\(/g, "Math.pow(")
      .replace(/\^/g, "**");

    // Safety check — only allow safe characters
    if (/[^0-9+\-*/().,%\sMath\w]/.test(sanitized)) {
      return "Error: invalid characters in expression";
    }

    // eslint-disable-next-line no-new-func
    const result = Function(`"use strict"; return (${sanitized})`)();
    return String(result);
  } catch {
    return `Error evaluating: ${expression}`;
  }
}