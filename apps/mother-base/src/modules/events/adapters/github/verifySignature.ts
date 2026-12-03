import { timingSafeEqual, createHmac } from "node:crypto";

function verifySignature(
  secret: string,
  header: string | undefined,
  payload: Buffer,
): boolean {
  if (header == undefined) return false;

  const hmac = createHmac("sha256", secret).update(payload).digest("hex");

  const hmacBuffer = Buffer.from("sha256=" + hmac);
  const headerBuffer = Buffer.from(header);
  if (hmacBuffer.length !== headerBuffer.length) return false;

  const isEqual = timingSafeEqual(hmacBuffer, headerBuffer);
  return isEqual;
}

export default verifySignature;
