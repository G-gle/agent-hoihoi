export const LIMITS = Object.freeze({ name: 100, message: 10000, bodyBytes: 131072,
  urlBytes: 15000, intervalSeconds: 15, formSeconds: 1800 });
export const escapeHTML = value => String(value ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const encoder = new TextEncoder();
export const bytes = value => encoder.encode(value).length;
function base64url(buffer) {
  return btoa(String.fromCharCode(...new Uint8Array(buffer))).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,'');
}
function decode(value) {
  if (!/^[A-Za-z0-9_-]+$/.test(value)) throw new Error('Invalid token');
  return Uint8Array.from(atob(value.replace(/-/g,'+').replace(/_/g,'/')), c=>c.charCodeAt(0));
}
export const randomToken = () => base64url(crypto.getRandomValues(new Uint8Array(32)));
export const uuid = value => /^[a-f0-9]{8}(-[a-f0-9]{4}){3}-[a-f0-9]{12}$/.test(value ?? '');
async function key(secret) {
  if (typeof secret !== 'string' || secret.length < 32) throw new Error('Signing unavailable');
  return crypto.subtle.importKey('raw', encoder.encode(secret), { name:'HMAC', hash:'SHA-256' }, false, ['sign','verify']);
}
export async function sign(secret, purpose, data) {
  const body = base64url(encoder.encode(JSON.stringify(data)));
  const signature = await crypto.subtle.sign('HMAC', await key(secret), encoder.encode(purpose+'.'+body));
  return body+'.'+base64url(signature);
}
export async function verify(secret, purpose, token) {
  try {
    if (typeof token !== 'string' || token.length > 3000 || token.split('.').length !== 2) return null;
    const [body,signature] = token.split('.');
    if (!await crypto.subtle.verify('HMAC', await key(secret), decode(signature), encoder.encode(purpose+'.'+body))) return null;
    return JSON.parse(new TextDecoder('utf-8',{fatal:true}).decode(decode(body)));
  } catch { return null; }
}
export async function fingerprint(data) {
  return base64url(await crypto.subtle.digest('SHA-256', encoder.encode(JSON.stringify(data))));
}
export function validateText(name, message) {
  if (!message.trim()) return 'Please enter a message.';
  if (Array.from(name).length > LIMITS.name) return 'Your name must be 100 characters or fewer.';
  if (Array.from(message).length > LIMITS.message) return 'Your message must be 10,000 characters or fewer.';
  if (/[\p{Cc}\p{Cs}]/u.test(name) || /[\p{Cs}\u0000-\u0008\u000b-\u001f\u007f-\u009f]/u.test(message)) return 'Please use plain text without control characters.';
  return '';
}
export function parseFields(raw, allowed) {
  // URLSearchParams silently accepts malformed percent escapes and invalid UTF-8.
  decodeURIComponent(raw.replace(/\+/g,' '));
  const fields = new URLSearchParams(raw);
  for (const key of fields.keys()) if (!allowed.includes(key) || fields.getAll(key).length !== 1) throw new Error('Invalid fields');
  return fields;
}
export async function readSubmission(request) {
  const allowed = ['name','message','submission_id'];
  if (request.method === 'GET') return parseFields(new URL(request.url).search.slice(1), allowed);
  if (!/^application\/x-www-form-urlencoded(?:\s*;\s*charset=utf-8)?$/i.test(request.headers.get('Content-Type') ?? '') ||
      !['identity',null].includes(request.headers.get('Content-Encoding'))) throw new Error('Unsupported form encoding');
  // Read a bounded body. Received bytes can be redisplayed on a size error;
  // bytes rejected before reaching this Worker cannot be reconstructed.
  const reader = request.body?.getReader(), chunks=[];
  let size=0;
  if (reader) while (true) {
    const {done,value}=await reader.read();
    if (done) break;
    size+=value.length;
    if (size>LIMITS.bodyBytes*4) { await reader.cancel(); throw new Error('Form too large to read'); }
    chunks.push(value);
  }
  const buffer=new Uint8Array(size); let offset=0;
  for (const chunk of chunks) { buffer.set(chunk,offset); offset+=chunk.length; }
  const fields=parseFields(new TextDecoder('utf-8',{fatal:true}).decode(buffer),allowed);
  return { fields, tooLarge: size>LIMITS.bodyBytes };
}
