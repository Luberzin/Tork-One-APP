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

export type GasMap = 0 | 1 | 2 | 3 | 4 | 5 | 6;
export type PedalMap = 20 | 21 | 22 | 23 | 24 | 25 | 26;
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
 */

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
  
  // Auxiliares
  getAllMaps,
  getMapInfo,
  isValidGasMap,
  isValidPedalByte,
};
