/**
 * MapConverter - Conversão de Mapas do P TORK ONE BT
 * 
 * Convertido de C# (Xamarin) para TypeScript (React Native)
 * 
 * Gerencia conversões entre:
 * - Mapas do Gas (0-6) <-> Pedal/Byte (20-26)
 * - Letras (z, a-f) <-> Números (0-6)
 */

// ============================================
// TIPOS E INTERFACES
// ============================================

export type GasMap = 0 | 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10;
export type PedalMap = 20 | 21 | 22 | 23 | 24 | 25 | 26 | 27 | 28 | 29 | 30;
export type MapLetter = 'z' | 'a' | 'b' | 'c' | 'd' | 'e' | 'f';

export interface MapInfo {
  gas: GasMap;
  pedal: PedalMap;
  letter: MapLetter;
}

// ============================================
// CONVERSÃO GAS <-> PEDAL (BYTE BLE)
// ============================================

/**
 * Converte mapa Gas (0-6) para byte Pedal (20-26)
 * Este é o byte que deve ser enviado ao dispositivo BLE
 * 
 * @param x Valor do mapa Gas (0-6)
 * @returns Valor do byte Pedal (20-26) para enviar ao BLE
 * 
 * @example
 * GtoP(0) // retorna 20 - Mapa 0 (Z/Branco)
 * GtoP(1) // retorna 21 - Mapa 1 (A)
 * GtoP(6) // retorna 26 - Mapa 6 (F/Vermelho)
 */
export function GtoP(x: number): PedalMap {
  const map: Record<number, PedalMap> = {
    0: 20,
    1: 21,
    2: 22,
    3: 23,
    4: 24,
    5: 25,
    6: 26,
  };
  
  return map[x] ?? 20;
}

/**
 * Converte byte Pedal (20-26) recebido do BLE para mapa Gas (0-6)
 * 
 * @param x Valor do byte Pedal (20-26) recebido do BLE
 * @returns Valor do mapa Gas (0-6)
 * 
 * @example
 * PtoG(20) // retorna 0
 * PtoG(23) // retorna 3
 * PtoG(26) // retorna 6
 */
export function PtoG(x: number): GasMap {
  const map: Record<number, GasMap> = {
    20: 0,
    21: 1,
    22: 2,
    23: 3,
    24: 4,
    25: 5,
    26: 6,
  };
  
  return map[x] ?? 0;
}

/**
 * Converte letra do mapa para número Gas (0-6)
 * 
 * @param x Letra do mapa (z, a-f)
 * @returns Valor do mapa Gas (0-6)
 * 
 * @example
 * letterToGas('z') // retorna 0
 * letterToGas('a') // retorna 1
 * letterToGas('f') // retorna 6
 */
export function letterToGas(x: string): GasMap {
  const map: Record<string, GasMap> = {
    'z': 0,
    'a': 1,
    'b': 2,
    'c': 3,
    'd': 4,
    'e': 5,
    'f': 6,
  };
  
  return map[x.toLowerCase()] ?? 0;
}

/**
 * Converte número Gas (0-6) para letra do mapa
 * 
 * @param x Valor do mapa Gas (0-6)
 * @returns Letra do mapa (z, a-f)
 * 
 * @example
 * gasToLetter(0) // retorna 'z'
 * gasToLetter(1) // retorna 'a'
 * gasToLetter(6) // retorna 'f'
 */
export function gasToLetter(x: number): MapLetter {
  const letters: MapLetter[] = ['z', 'a', 'b', 'c', 'd', 'e', 'f'];
  return letters[x] ?? 'z';
}

/**
 * Converte letra diretamente para byte Pedal (20-26)
 * Atalho para enviar ao BLE a partir da letra
 * 
 * @param x Letra do mapa (z, a-f)
 * @returns Byte Pedal (20-26) para enviar ao BLE
 * 
 * @example
 * letterToPedal('z') // retorna 20
 * letterToPedal('a') // retorna 21
 * letterToPedal('f') // retorna 26
 */
export function letterToPedal(x: string): PedalMap {
  return GtoP(letterToGas(x));
}

// ============================================
// FUNÇÕES AUXILIARES
// ============================================

/**
 * Obtém todos os mapas disponíveis (0-6)
 */
export function getAllMaps(): GasMap[] {
  return [0, 1, 2, 3, 4, 5, 6];
}

/**
 * Obtém informações completas de um mapa
 */
export function getMapInfo(map: number): MapInfo {
  const gasMap = (map >= 0 && map <= 6 ? map : 0) as GasMap;
  
  return {
    gas: gasMap,
    pedal: GtoP(gasMap),
    letter: gasToLetter(gasMap),
  };
}

/**
 * Verifica se um valor é um mapa Gas válido (0-6)
 */
export function isValidGasMap(value: number): value is GasMap {
  return Number.isInteger(value) && value >= 0 && value <= 6;
}

/**
 * Verifica se um valor é um byte Pedal válido (20-26)
 */
export function isValidPedalByte(value: number): value is PedalMap {
  return Number.isInteger(value) && value >= 20 && value <= 26;
}

// ============================================
// MODOS ESPECIAIS (PEDALCHIP/GASPEDAL)
// ============================================

/**
 * Bytes para modos especiais do Pedalchip
 */
export const MODO_BYTES = {
  VALET: 27,
  ECO: 28,
  BLOCK: 29,
  AUTOSTOP: 30,
} as const;

/**
 * Mapeamento de modo string para byte
 */
export const MODO_STRING_TO_BYTE: Record<string, number> = {
  'Valet': 27,
  'eco': 28,
  'Block': 29,
  'Autostop': 30,
};

/**
 * Mapeamento de byte para modo string
 */
export const BYTE_TO_MODO_STRING: Record<number, string> = {
  27: 'Valet',
  28: 'eco',
  29: 'Block',
  30: 'Autostop',
};

export type ModoEspecial = 'Valet' | 'eco' | 'Block' | 'Autostop';

/**
 * Converte nome do modo para byte a ser enviado ao dispositivo
 * 
 * @param modo Nome do modo (Valet, eco, Block)
 * @returns Byte correspondente (7, 8, 9) ou null se inválido
 * 
 * @example
 * modoToByte('Valet') // retorna 27
 * modoToByte('eco')   // retorna 28
 * modoToByte('Block') // retorna 29
 * modoToByte('Autostop') // retorna 30
 */
export function modoToByte(modo: string): number | null {
  const map: Record<string, number> = {
    'valet': MODO_BYTES.VALET,
    'eco': MODO_BYTES.ECO,
    'block': MODO_BYTES.BLOCK,
    'autostop': MODO_BYTES.AUTOSTOP,
  };
  
  return map[modo.toLowerCase()] ?? null;
}

/**
 * Converte byte recebido para nome do modo
 * 
 * @param byte Byte recebido (7, 8, 9)
 * @returns Nome do modo ou null se não for um modo especial
 * 
 * @example
 * byteToModo(27) // retorna 'Valet'
 * byteToModo(28) // retorna 'eco'
 * byteToModo(29) // retorna 'Block'
 * byteToModo(30) // retorna 'Autostop'
 */
export function byteToModo(byte: number): ModoEspecial | null {
  const map: Record<number, ModoEspecial> = {
    27: 'Valet',
    28: 'eco',
    29: 'Block',
    30: 'Autostop',
  };
  
  return map[byte] ?? null;
}

// ============================================
// TABELA DE REFERÊNCIA
// ============================================
/**
 * Mapa 0 (Z) - Branco   -> Byte 20
 * Mapa 1 (A) - Turquesa -> Byte 21
 * Mapa 2 (B) - Verde    -> Byte 22
 * Mapa 3 (C) - Lima     -> Byte 23
 * Mapa 4 (D) - Amarelo  -> Byte 24
 * Mapa 5 (E) - Laranja  -> Byte 25
 * Mapa 6 (F) - Vermelho -> Byte 26
 * 
 * Modo Valet    -> Byte 27
 * Modo Eco      -> Byte 28
 * Modo Block    -> Byte 29
 * Modo Autostop -> Byte 30
 */

// ============================================
// CONVERSÃO DE LETRAS ASCII (PIGGYBACK)
// ============================================

/**
 * Mapeamento de bytes ASCII para número do mapa
 * Usado para leitura do Piggyback que retorna letras ASCII
 * 
 * z (122) = OFF (MAP 0)
 * a (97)  = MAP 1
 * b (98)  = MAP 2
 * c (99)  = MAP 3
 * d (100) = MAP 4
 * e (101) = MAP 5
 * f (102) = MAP 6
 */
export const LETTER_BYTE_TO_MAP: Record<number, number> = {
  122: 0,  // 'z' = OFF
  97: 1,   // 'a' = MAP1
  98: 2,   // 'b' = MAP2
  99: 3,   // 'c' = MAP3
  100: 4,  // 'd' = MAP4
  101: 5,  // 'e' = MAP5
  102: 6,  // 'f' = MAP6
};

/**
 * Verifica se um byte é uma letra ASCII válida para mapa (z, a-f)
 */
export function isValidLetterByte(byte: number): boolean {
  return LETTER_BYTE_TO_MAP[byte] !== undefined;
}

/**
 * Converte byte ASCII (letra) para número do mapa
 * 
 * @param byte Byte ASCII da letra (97-102 para a-f, 122 para z)
 * @returns Número do mapa (0-6) ou null se inválido
 */
export function letterByteToMap(byte: number): number | null {
  return LETTER_BYTE_TO_MAP[byte] ?? null;
}

/**
 * Exportação default com todas as funções
 */
export default {
  // Conversões principais
  GtoP,
  PtoG,
  letterToGas,
  gasToLetter,
  letterToPedal,
  
  // Modos especiais
  MODO_BYTES,
  MODO_STRING_TO_BYTE,
  BYTE_TO_MODO_STRING,
  modoToByte,
  byteToModo,
  
  // Letras ASCII (Piggyback)
  LETTER_BYTE_TO_MAP,
  isValidLetterByte,
  letterByteToMap,
  
  // Auxiliares
  getAllMaps,
  getMapInfo,
  isValidGasMap,
  isValidPedalByte,
};
