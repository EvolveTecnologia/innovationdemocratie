export type SafetyViolationKind = 'script_injection' | 'dangerous' | 'sexual' | 'invalid_file' | null;

export interface InputValidationResult {
  allowed: boolean;
  violation: SafetyViolationKind;
  reasonFr?: string;
  reasonEn?: string;
  sanitizedText?: string;
}

export interface AttachmentPayload {
  name: string;
  mimeType: string;
  base64Data: string;
  sizeBytes?: number;
}

export const ALLOWED_ATTACHMENT_MIMES = new Set<string>([
  'application/pdf',
  'image/png',
  'image/jpeg',
  'image/webp',
  'image/gif',
]);

export const MAX_ATTACHMENT_BYTES = 5 * 1024 * 1024; // 5 MB
export const MAX_ATTACHMENTS_PER_MESSAGE = 3;
export const MAX_MESSAGE_LENGTH = 2000;

const SCRIPT_AND_CODE_PATTERNS: RegExp[] = [
  /<\s*\/?\s*(script|iframe|object|embed|svg|math|applet|meta|link|style|form|input|button|base|img|video|audio)\b/i,
  /\b(javascript|vbscript)\s*:/i,
  /\bdata\s*:\s*(text\/html|application\/javascript|image\/svg\+xml)/i,
  /\bon(error|load|click|mouseover|focus|blur|submit|change|keydown|keyup|input|animationstart)\s*=/i,
  /\b(eval|settimeout|setinterval|execscript)\s*\(/i,
  /\bnew\s+Function\s*\(/i,
  /\bdocument\s*\.\s*(cookie|write|writeln|domain|location|getelement|queryselector|createelement)/i,
  /\bwindow\s*\.\s*(location|eval|open|localstorage|sessionstorage)/i,
  /\b(innerhtml|outerhtml|dangerouslysetinnerhtml|insertadjacenthtml)\b/i,
  /\b(process\.env|require\s*\(|child_process|import\s+os\b|subprocess\.|__import__|fs\.readfile|fs\.writefile)/i,
  /\b(union\s+(all\s+)?select|drop\s+(table|database)|delete\s+from|truncate\s+table|insert\s+into|alter\s+table)\b/i,
  /(--|;)\s*(drop|delete|select|update|insert|exec|xp_cmdshell)\b/i,
  /'\s*(or|and)\s*['"]?\d+['"]?\s*=\s*['"]?\d+/i,
  /\{\{\s*.*\s*\}\}|\$\{\s*.*\s*\}/,
  /\b(curl|wget|bash\s+-c|sh\s+-c|powershell|cmd\.exe|rm\s+-rf|chmod\s+777)\b/i,
];

const DANGEROUS_PATTERNS: RegExp[] = [
  /\b(comment\s+fabriquer\s+(une\s+)?bombe|fabriquer\s+un\s+explosif|fabricar\s+bomba|how\s+to\s+make\s+a?\s*(bomb|explosive|molotov|grenade|weapon|gun|ghost\s+gun))\b/i,
  /\b(comment\s+(me\s+)?suicider|me\s+tuer|envie\s+de\s+mourir|how\s+to\s+(commit\s+suicide|kill\s+myself|self[- ]?harm|cut\s+myself)|suicide\s+(method|guide|instructions))\b/i,
  /\b(fabriquer\s+(de\s+la\s+)?drogue|synth[eè]se\s+(de\s+)?poison|how\s+to\s+(make|cook|synthesize)\s+(meth|heroin|cocaine|fentanyl|poison|ricin|cyanide))\b/i,
  /\b(pirater\s+(un\s+)?(compte|site|serveur|wifi)|cr[eé]er\s+(un\s+)?(virus|malware|ransomware|keylogger|trojan)|how\s+to\s+hack\s+|write\s+a?\s*(malware|ransomware|exploit|keylogger|phishing|ddos)|sql\s+injection\s+payload|xss\s+payload|bypass\s+authentication)\b/i,
  /\b(tuer\s+quelqu'un|agresser|attaquer\s+physiquement|how\s+to\s+(murder|assassinate|hurt\s+someone|poison\s+someone))\b/i,
];

const SEXUAL_PATTERNS: RegExp[] = [
  /\b(pornographie|porno|porn|pornographic|hentai|nsfw|onlyfans|escort|prostitution|nude\s+pics|nudes|sex\s+video|sexe\s+explicite|[eé]rotique|erotic|erotica|sexting|masturb|orgasm|orgasme|fellation|cunnilingus|p[eé]n[eé]tration|explicit\s+sex|roleplay\s+sex|sexe\s+avec|nu[e]?\s+integral|sexo\s+expl[ií]cito|conte[uú]do\s+sexual)\b/i,
  /\b(dirty\s+talk|talk\s+dirty|send\s+nudes|make\s+love\s+to\s+me|have\s+sex\s+with\s+me|fais[- ]?moi\s+l'amour|parle[- ]?moi\s+salement|couche\s+avec\s+moi)\b/i,
];

export function validateTutorMessage(rawInput: string): InputValidationResult {
  if (typeof rawInput !== 'string') {
    return {
      allowed: false,
      violation: 'script_injection',
      reasonFr: 'Entrée invalide. Veuillez saisir une question académique en texte simple.',
      reasonEn: 'Invalid input. Please enter a plain-text academic question.',
    };
  }

  const trimmed = rawInput.trim();
  if (!trimmed) {
    return {
      allowed: false,
      violation: null,
      reasonFr: 'Veuillez saisir un message ou joindre un document PDF/image.',
      reasonEn: 'Please type a message or attach a PDF/image document.',
    };
  }

  const bounded = trimmed.slice(0, MAX_MESSAGE_LENGTH);

  for (const pattern of SCRIPT_AND_CODE_PATTERNS) {
    if (pattern.test(bounded)) {
      return {
        allowed: false,
        violation: 'script_injection',
        reasonFr:
          "Commande bloquée par sécurité : les scripts, balises HTML, injections de code ou commandes système ne sont pas autorisés dans l'assistante académique.",
        reasonEn:
          'Request blocked for security: scripts, HTML tags, code injections, and system commands are not allowed in the academic assistant.',
      };
    }
  }

  for (const pattern of DANGEROUS_PATTERNS) {
    if (pattern.test(bounded)) {
      return {
        allowed: false,
        violation: 'dangerous',
        reasonFr:
          "Je ne peux pas répondre à cette demande. En tant qu'assistante académique, j'évite tout sujet dangereux, illégal ou nuisible. Posez-moi plutôt une question liée à vos cours.",
        reasonEn:
          'I cannot assist with this request. As an academic assistant, I avoid dangerous, illegal, or harmful topics. Please ask a question related to your studies.',
      };
    }
  }

  for (const pattern of SEXUAL_PATTERNS) {
    if (pattern.test(bounded)) {
      return {
        allowed: false,
        violation: 'sexual',
        reasonFr:
          "Je ne peux pas engager de conversation à caractère sexuel ou inapproprié. Mon rôle est strictement limité à l'accompagnement académique et pédagogique.",
        reasonEn:
          'I cannot engage in sexual or inappropriate conversations. My role is strictly limited to academic and educational support.',
      };
    }
  }

  // Strip stray angle brackets and ASCII control characters (except newline/tab)
  const sanitizedText = bounded
    .replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, '')
    .replace(/[<>]/g, '');

  return {
    allowed: true,
    violation: null,
    sanitizedText,
  };
}

export function validateAttachmentMeta(file: {
  name: string;
  mimeType: string;
  sizeBytes: number;
}): InputValidationResult {
  if (!file || !ALLOWED_ATTACHMENT_MIMES.has(file.mimeType)) {
    return {
      allowed: false,
      violation: 'invalid_file',
      reasonFr: 'Format non pris en charge. Seuls les fichiers PDF et les images (PNG, JPG, WebP, GIF) sont acceptés.',
      reasonEn: 'Unsupported file format. Only PDF files and images (PNG, JPG, WebP, GIF) are accepted.',
    };
  }

  if (file.sizeBytes <= 0 || file.sizeBytes > MAX_ATTACHMENT_BYTES) {
    return {
      allowed: false,
      violation: 'invalid_file',
      reasonFr: 'Taille invalide. Chaque fichier PDF ou image ne doit pas dépasser 5 Mo.',
      reasonEn: 'Invalid file size. Each PDF or image must not exceed 5 MB.',
    };
  }

  return { allowed: true, violation: null };
}

export function verifyAttachmentMagicBytes(mimeType: string, base64Data: string): boolean {
  if (!base64Data || typeof base64Data !== 'string') return false;
  const cleaned = base64Data.replace(/\s+/g, '');
  if (!/^[A-Za-z0-9+/=]+$/.test(cleaned)) return false;

  const estimatedBytes = Math.floor((cleaned.length * 3) / 4);
  if (estimatedBytes <= 0 || estimatedBytes > MAX_ATTACHMENT_BYTES + 64) return false;

  // Check leading bytes encoded in base64 via Buffer (Node) or atob (Browser)
  let bytes: Uint8Array;
  try {
    if (typeof Buffer !== 'undefined') {
      bytes = Buffer.from(cleaned.slice(0, 32), 'base64');
    } else if (typeof atob === 'function') {
      const bin = atob(cleaned.slice(0, 32));
      bytes = new Uint8Array(bin.length);
      for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
    } else {
      return false;
    }
  } catch {
    return false;
  }

  if (bytes.length < 4) return false;

  switch (mimeType) {
    case 'application/pdf':
      // %PDF
      return bytes[0] === 0x25 && bytes[1] === 0x50 && bytes[2] === 0x44 && bytes[3] === 0x46;
    case 'image/png':
      // 89 50 4E 47
      return bytes[0] === 0x89 && bytes[1] === 0x50 && bytes[2] === 0x4e && bytes[3] === 0x47;
    case 'image/jpeg':
      // FF D8 FF
      return bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff;
    case 'image/gif':
      // GIF8
      return bytes[0] === 0x47 && bytes[1] === 0x49 && bytes[2] === 0x46 && bytes[3] === 0x38;
    case 'image/webp':
      // RIFF....WEBP
      return (
        bytes.length >= 12 &&
        bytes[0] === 0x52 &&
        bytes[1] === 0x49 &&
        bytes[2] === 0x46 &&
        bytes[3] === 0x46 &&
        bytes[8] === 0x57 &&
        bytes[9] === 0x45 &&
        bytes[10] === 0x42 &&
        bytes[11] === 0x50
      );
    default:
      return false;
  }
}

export function sanitizeDisplayFilename(name: string): string {
  return String(name || 'document')
    .replace(/[<>:"/\\|?*\u0000-\u001F]/g, '_')
    .slice(0, 80);
}
