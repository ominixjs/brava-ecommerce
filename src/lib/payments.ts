// Camada adaptadora de pagamentos (site estático, sem banco nem servidor).
//
// CARTÃO — MODO DEMONSTRAÇÃO: nenhum gateway está configurado, então
// processCardPayment() apenas valida o cartão e simula a aprovação, sem
// cobrar nada. Para cobrar de verdade, troque CARD_PAYMENT_MODE e implemente
// a chamada ao gateway (ex.: Mercado Pago) dentro de processCardPayment(),
// mantendo a mesma assinatura. Nunca grave número completo nem CVV: o pedido
// guarda só bandeira, últimos 4 dígitos e parcelas.
//
// PIX — payload EMV (BR Code) estático gerado no navegador a partir de
// payment-config.ts. Sem chave configurada, nenhum QR Code é gerado.
import { paymentConfig } from "./payment-config";

export const CARD_PAYMENT_MODE: "demo" | "gateway" = "demo";

export type PaymentMethod = "pix" | "cartao" | "boleto";

export type PaymentStatus =
  | "aguardando_pagamento"
  | "aprovado"
  | "em_analise"
  | "cancelado";

/** Detalhes seguros do pagamento salvos no pedido (nunca o cartão inteiro). */
export type PaymentDetails = {
  method: PaymentMethod;
  status: PaymentStatus;
  /** Cartão: bandeira detectada. */
  brand?: string;
  /** Cartão: últimos 4 dígitos. */
  last4?: string;
  /** Cartão: número de parcelas (1–10, sem juros). */
  installments?: number;
  /** Cartão: valor de cada parcela, em centavos. */
  installmentCents?: number;
  /** Boleto: vencimento em ISO. Pix: validade do QR Code em ISO. */
  dueAt?: string;
  /** true quando aprovado pelo modo demonstração (sem cobrança real). */
  demo?: boolean;
};

/* ---------------- Cartão de crédito ---------------- */

export type CardInput = {
  number: string;
  holderName: string;
  expiry: string; // MM/AA
  cvv: string;
  installments: number;
};

export const onlyDigits = (value: string) => value.replace(/\D/g, "");

/** Máscara 0000 0000 0000 0000 (Amex: 0000 000000 00000). */
export function maskCardNumber(value: string): string {
  const digits = onlyDigits(value).slice(0, 19);
  if (/^3[47]/.test(digits)) {
    return [digits.slice(0, 4), digits.slice(4, 10), digits.slice(10, 15)]
      .filter(Boolean)
      .join(" ");
  }
  return digits.replace(/(\d{4})(?=\d)/g, "$1 ");
}

export function detectCardBrand(value: string): string | null {
  const digits = onlyDigits(value);
  if (!digits) return null;
  // Elo e Hipercard antes de Visa/Mastercard: vários BINs começam com 4/5/6.
  if (
    /^(4011(78|79)|43(1274|8935)|45(1416|7393|763(1|2))|50(4175|6699|67[0-7]\d|9000)|627780|63(6297|6368|6369)|650(03[1-3]|04[0-9]|05[0-9]|4[0-9]\d|5[0-9]\d|7[0-2]\d|90[0-9]|9[1-9]\d)|65165[2-9]|6550[0-9]{2})/.test(
      digits,
    )
  )
    return "Elo";
  if (/^(606282|3841)/.test(digits)) return "Hipercard";
  if (/^4/.test(digits)) return "Visa";
  if (/^(5[1-5]|2[2-7])/.test(digits)) return "Mastercard";
  if (/^3[47]/.test(digits)) return "Amex";
  return null;
}

export function luhnValid(value: string): boolean {
  const digits = onlyDigits(value);
  if (digits.length < 13 || digits.length > 19) return false;
  let sum = 0;
  let double = false;
  for (let i = digits.length - 1; i >= 0; i--) {
    let digit = Number(digits[i]);
    if (double) {
      digit *= 2;
      if (digit > 9) digit -= 9;
    }
    sum += digit;
    double = !double;
  }
  return sum % 10 === 0;
}

/** Máscara MM/AA enquanto digita. */
export function maskExpiry(value: string): string {
  const digits = onlyDigits(value).slice(0, 4);
  return digits.length > 2 ? `${digits.slice(0, 2)}/${digits.slice(2)}` : digits;
}

export function validateCard(card: CardInput): Record<string, string> {
  const errors: Record<string, string> = {};
  const digits = onlyDigits(card.number);

  if (digits.length < 13) {
    errors.cardNumber = "Informe o número do cartão.";
  } else if (!luhnValid(digits)) {
    errors.cardNumber = "Número de cartão inválido. Confira os dígitos.";
  } else if (!detectCardBrand(digits)) {
    errors.cardNumber = "Bandeira não aceita. Use Visa, Mastercard, Elo, Amex ou Hipercard.";
  }

  if (card.holderName.trim().length < 3) {
    errors.cardName = "Informe o nome impresso no cartão.";
  }

  const expiryMatch = /^(\d{2})\/(\d{2})$/.exec(card.expiry.trim());
  if (!expiryMatch) {
    errors.cardExpiry = "Use o formato MM/AA.";
  } else {
    const month = Number(expiryMatch[1]);
    const year = 2000 + Number(expiryMatch[2]);
    const now = new Date();
    if (month < 1 || month > 12) {
      errors.cardExpiry = "Mês de validade inválido.";
    } else if (year < now.getFullYear() || (year === now.getFullYear() && month < now.getMonth() + 1)) {
      errors.cardExpiry = "Cartão vencido.";
    }
  }

  const cvvDigits = onlyDigits(card.cvv);
  const expectedCvvLength = detectCardBrand(digits) === "Amex" ? 4 : 3;
  if (cvvDigits.length !== expectedCvvLength) {
    errors.cardCvv = `Informe os ${expectedCvvLength} dígitos de segurança.`;
  }

  if (!Number.isInteger(card.installments) || card.installments < 1 || card.installments > 10) {
    errors.cardInstallments = "Escolha de 1 a 10 parcelas.";
  }

  return errors;
}

export function installmentCentsFor(totalCents: number, installments: number): number {
  return Math.round(totalCents / installments);
}

/**
 * Processa o pagamento no cartão.
 * Modo demonstração: valida e aprova sem cobrar. Ao plugar um gateway,
 * substitua o corpo mantendo entrada/saída (nunca persista número/CVV).
 */
export async function processCardPayment(
  card: CardInput,
  totalCents: number,
): Promise<{ ok: true; payment: PaymentDetails } | { ok: false; errors: Record<string, string> }> {
  const errors = validateCard(card);
  if (Object.keys(errors).length) return { ok: false, errors };

  if (CARD_PAYMENT_MODE !== "demo") {
    return {
      ok: false,
      errors: { form: "Pagamento no cartão ainda não está ativo nesta loja." },
    };
  }

  // Simula o tempo de processamento do gateway.
  await new Promise((resolve) => setTimeout(resolve, 1200));

  const digits = onlyDigits(card.number);
  return {
    ok: true,
    payment: {
      method: "cartao",
      status: "aprovado",
      brand: detectCardBrand(digits) ?? undefined,
      last4: digits.slice(-4),
      installments: card.installments,
      installmentCents: installmentCentsFor(totalCents, card.installments),
      demo: true,
    },
  };
}

/* ---------------- Pix (BR Code / EMV) ---------------- */

export function isPixConfigured(): boolean {
  return Boolean(
    paymentConfig.pixKey.trim() &&
      paymentConfig.receiverName.trim() &&
      paymentConfig.receiverCity.trim(),
  );
}

const emvField = (id: string, value: string) =>
  `${id}${String(value.length).padStart(2, "0")}${value}`;

const normalizePixText = (value: string, maxLength: number) =>
  value
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toUpperCase()
    .replace(/[^A-Z0-9 ]/g, "")
    .trim()
    .slice(0, maxLength);

/** CRC16-CCITT (polinômio 0x1021, inicial 0xFFFF), exigido no fim do BR Code. */
export function crc16(payload: string): string {
  let crc = 0xffff;
  for (let i = 0; i < payload.length; i++) {
    crc ^= payload.charCodeAt(i) << 8;
    for (let bit = 0; bit < 8; bit++) {
      crc = crc & 0x8000 ? ((crc << 1) ^ 0x1021) & 0xffff : (crc << 1) & 0xffff;
    }
  }
  return crc.toString(16).toUpperCase().padStart(4, "0");
}

/**
 * Monta o payload Pix copia-e-cola (EMV/BR Code) com valor e txid do pedido.
 * Retorna null se a chave Pix não estiver configurada em payment-config.ts.
 */
export function buildPixPayload({
  amountCents,
  txid,
}: {
  amountCents: number;
  txid: string;
}): string | null {
  if (!isPixConfigured()) return null;

  const merchantAccount = emvField(
    "26",
    emvField("00", "br.gov.bcb.pix") + emvField("01", paymentConfig.pixKey.trim()),
  );
  const cleanTxid = txid.replace(/[^A-Za-z0-9]/g, "").slice(0, 25) || "***";
  const payloadWithoutCrc =
    emvField("00", "01") +
    merchantAccount +
    emvField("52", "0000") +
    emvField("53", "986") +
    emvField("54", (amountCents / 100).toFixed(2)) +
    emvField("58", "BR") +
    emvField("59", normalizePixText(paymentConfig.receiverName, 25)) +
    emvField("60", normalizePixText(paymentConfig.receiverCity, 15)) +
    emvField("62", emvField("05", cleanTxid)) +
    "6304";

  return payloadWithoutCrc + crc16(payloadWithoutCrc);
}

/* ---------------- Boleto ---------------- */

/** Vencimento do boleto: 2 dias úteis a partir de hoje. */
export function boletoDueDate(from = new Date()): Date {
  const due = new Date(from);
  let added = 0;
  while (added < 2) {
    due.setDate(due.getDate() + 1);
    if (due.getDay() !== 0 && due.getDay() !== 6) added++;
  }
  return due;
}
