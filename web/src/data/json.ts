function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

/**
 * Typed reads from parsed JSON. A path is dotted and may index lists (`exits.0.txHash`); every
 * error names the document and the path, as `<what>: <path> is missing`.
 */
export class JsonReader {
  constructor(readonly what: string) {}

  /** An error that names this document; callers `throw` it so TypeScript narrows after the check. */
  error(message: string): Error {
    return new Error(`${this.what}: ${message}`);
  }

  private lookup(value: unknown, path: string): unknown {
    let current: unknown = value;
    for (const key of path.split(".")) {
      if (Array.isArray(current) && /^\d+$/.test(key)) current = current[Number(key)];
      else if (isRecord(current)) current = current[key];
      else return undefined;
    }
    return current;
  }

  has(value: unknown, path: string): boolean {
    return this.lookup(value, path) !== undefined;
  }

  get(value: unknown, path: string): unknown {
    const found = this.lookup(value, path);
    if (found === undefined) throw this.error(`${path} is missing`);
    return found;
  }

  text(value: unknown, path: string): string {
    const found = this.get(value, path);
    if (typeof found !== "string") throw this.error(`${path} is not a string`);
    return found;
  }

  num(value: unknown, path: string): number {
    const found = this.get(value, path);
    if (typeof found !== "number") throw this.error(`${path} is not a number`);
    return found;
  }

  bool(value: unknown, path: string): boolean {
    const found = this.get(value, path);
    if (typeof found !== "boolean") throw this.error(`${path} is not a boolean`);
    return found;
  }

  /** A decimal integer string (an i128 amount in 7-decimal base units) as a bigint. */
  amount(value: unknown, path: string): bigint {
    const found = this.text(value, path);
    if (!/^-?\d+$/.test(found)) throw this.error(`${path} is not an integer string`);
    return BigInt(found);
  }

  list(value: unknown, path: string): unknown[] {
    const found = this.get(value, path);
    if (!Array.isArray(found)) throw this.error(`${path} is not a list`);
    return found;
  }
}
