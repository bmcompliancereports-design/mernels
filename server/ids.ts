import { randomBytes } from "node:crypto";

const ALPHABET = "23456789ABCDEFGHJKLMNPQRSTUVWXYZ"; // no 0/O/1/I

export function code(len: number) {
  const bytes = randomBytes(len);
  let s = "";
  for (let i = 0; i < len; i++) s += ALPHABET[bytes[i] % ALPHABET.length];
  return s;
}

export const newOrderRef = () => `MN-${code(6)}`;
export const newViewToken = () => randomBytes(18).toString("base64url");
export const newClaimCode = () => code(10);
