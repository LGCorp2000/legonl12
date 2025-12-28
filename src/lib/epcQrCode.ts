export interface EPCPaymentData {
  accountName: string;
  iban: string;
  bic: string;
  amount: number;
  reference: string;
  purpose?: string;
}

function validateIBAN(iban: string): boolean {
  // Remove spaces and convert to uppercase
  const cleanIban = iban.replace(/\s/g, '').toUpperCase();

  // Check length (15-34 characters)
  if (cleanIban.length < 15 || cleanIban.length > 34) {
    return false;
  }

  // Check format: 2 letters, 2 digits, then alphanumeric
  if (!/^[A-Z]{2}[0-9]{2}[A-Z0-9]+$/.test(cleanIban)) {
    return false;
  }

  // Validate checksum using mod-97 algorithm
  // Move first 4 characters to end and convert letters to numbers
  const rearranged = cleanIban.slice(4) + cleanIban.slice(0, 4);
  const numericString = rearranged.replace(/[A-Z]/g, (char) =>
    (char.charCodeAt(0) - 55).toString()
  );

  // Calculate mod 97
  let remainder = numericString.slice(0, 9);
  for (let i = 9; i < numericString.length; i += 7) {
    remainder = (parseInt(remainder, 10) % 97).toString() + numericString.slice(i, i + 7);
  }

  return parseInt(remainder, 10) % 97 === 1;
}

export function generateEPCString(data: EPCPaymentData): string {
  const {
    accountName,
    iban,
    bic,
    amount,
    reference,
    purpose = '',
  } = data;

  // Normalize IBAN and BIC (remove all spaces and convert to uppercase)
  const ibanNormalized = iban.replace(/\s/g, '').toUpperCase();
  const bicNormalized = bic.replace(/\s/g, '').toUpperCase();

  // Format amount with exactly 2 decimal places
  const amountFormatted = amount.toFixed(2);

  // Validate and sanitize fields
  if (!ibanNormalized || !bicNormalized || !accountName || amount <= 0) {
    throw new Error('Invalid payment data');
  }

  // Validate IBAN format and checksum
  if (!validateIBAN(ibanNormalized)) {
    console.error('Invalid IBAN:', ibanNormalized);
    throw new Error('Invalid IBAN format or checksum. Please verify the IBAN is correct.');
  }

  // Validate BIC format (8 or 11 characters)
  if (!/^[A-Z]{6}[A-Z0-9]{2}([A-Z0-9]{3})?$/.test(bicNormalized)) {
    console.error('Invalid BIC:', bicNormalized);
    throw new Error('Invalid BIC format. BIC must be 8 or 11 characters.');
  }

  // EPC QR Code standard (EPC069-12) requires exactly 12 lines
  // Each line must be separated by LF (\n), not CRLF
  const epcLines = [
    'BCD',                                      // Line 1: Service Tag
    '002',                                      // Line 2: Version
    '1',                                        // Line 3: Character set (1 = UTF-8)
    'SCT',                                      // Line 4: Identification (SEPA Credit Transfer)
    bicNormalized,                              // Line 5: BIC (8 or 11 chars)
    accountName.substring(0, 70),               // Line 6: Beneficiary Name (max 70 chars)
    ibanNormalized,                             // Line 7: Beneficiary Account (IBAN without spaces)
    `EUR${amountFormatted}`,                    // Line 8: Amount in EUR with exactly 2 decimals
    (purpose || '').substring(0, 4),            // Line 9: Purpose code (max 4 chars, can be empty)
    '',                                         // Line 10: Structured Reference (ISO 11649, leave empty)
    (reference || '').substring(0, 140),        // Line 11: Unstructured Remittance (max 140 chars)
    '',                                         // Line 12: Beneficiary to originator info (optional)
  ];

  const epcString = epcLines.join('\n');

  // Debug: Log exact bytes
  console.log('=== EPC QR Debug ===');
  console.log('String length:', epcString.length);
  console.log('Byte representation:', Array.from(epcString).map((c, i) =>
    `[${i}]='${c}' (${c.charCodeAt(0)})`
  ).join(', '));
  console.log('Lines:', epcLines.length);
  console.log('Raw string:', JSON.stringify(epcString));

  return epcString;
}