/**
 * deviceIdentifier.ts
 *
 * Identificação cross-platform de dispositivos BLE (Android + iOS).
 *
 * ESTRATÉGIA:
 * - Android: Poderia usar OUI do MAC, mas é frágil (MAC pode ser randomizado).
 * - iOS: Core Bluetooth não expõe MAC real — gera UUID aleatório por app.
 * - SOLUÇÃO UNIFICADA: Identificar pelo NOME do dispositivo (confiável em ambas as plataformas).
 *   O nome é anunciado no advertisement packet e está disponível tanto no Android quanto no iOS.
 *   Como fallback adicional, usamos os UUIDs de serviço anunciados.
 */

export type DeviceType = 'G_PEDAL' | 'P_CHIP' | 'UNKNOWN';

export interface BLEDeviceRaw {
  id: string;           // Android: endereço MAC | iOS: UUID gerado pelo Core Bluetooth
  name: string | null;
  serviceUUIDs?: string[] | null;
  rssi?: number | null;
}

// ─────────────────────────────────────────────────────────────────────────────
// CONFIGURAÇÃO CENTRAL DE IDENTIFICAÇÃO
// ─────────────────────────────────────────────────────────────────────────────

const DEVICE_IDENTIFIERS: Record<DeviceType, {
  namePrefixes: string[];
  serviceUUIDs?: string[];
}> = {
  G_PEDAL: {
    namePrefixes: ['G PEDAL'],
    serviceUUIDs: ['0000ffe0-0000-1000-8000-00805f9b34fb'],
  },
  P_CHIP: {
    namePrefixes: ['P TORK', 'P CHIP'],
    serviceUUIDs: ['0000ffe0-0000-1000-8000-00805f9b34fb'],
  },
  UNKNOWN: {
    namePrefixes: [],
  },
};

// ─────────────────────────────────────────────────────────────────────────────
// FUNÇÃO PRINCIPAL
// ─────────────────────────────────────────────────────────────────────────────

/**
 * Identifica o tipo de um dispositivo BLE.
 *
 * Ordem de prioridade:
 *  1. Nome do dispositivo (mais confiável, funciona em Android e iOS)
 *  2. UUIDs de serviço anunciados (fallback quando o nome não está disponível)
 *
 * O endereço MAC NÃO é usado porque:
 *  - No iOS o MAC real nunca é exposto pelo Core Bluetooth.
 *  - No Android moderno o MAC pode ser randomizado.
 */
export function identifyDeviceType(device: BLEDeviceRaw): DeviceType {
  // 1️⃣  Identificação por nome (preferencial)
  if (device.name) {
    const upperName = device.name.toUpperCase().trim();

    for (const [type, config] of Object.entries(DEVICE_IDENTIFIERS) as [DeviceType, typeof DEVICE_IDENTIFIERS[DeviceType]][]) {
      if (type === 'UNKNOWN') continue;
      if (config.namePrefixes.some(prefix => upperName.startsWith(prefix.toUpperCase()))) {
        return type;
      }
    }
  }

  // 2️⃣  Fallback: UUIDs de serviço (quando o nome não estiver disponível)
  // Nota: quando os dois dispositivos compartilham o mesmo service UUID (como neste caso — FFE0),
  // este fallback sozinho não é suficiente para distingui-los. Mas serve para confirmar
  // que é um dos nossos dispositivos suportados.
  // Se você tiver UUIDs de serviço distintos por modelo no futuro, este bloco já está preparado.
  if (device.serviceUUIDs && device.serviceUUIDs.length > 0) {
    const normalizedServiceUUIDs = device.serviceUUIDs.map(u => u.toLowerCase());

    for (const [type, config] of Object.entries(DEVICE_IDENTIFIERS) as [DeviceType, typeof DEVICE_IDENTIFIERS[DeviceType]][]) {
      if (type === 'UNKNOWN') continue;
      if (config.serviceUUIDs?.some(uuid => normalizedServiceUUIDs.includes(uuid.toLowerCase()))) {
        // Mesmo UUID de serviço — retorna ambíguo como P_CHIP por convenção
        // (ajuste se você diferenciar os UUIDs no futuro)
        return type;
      }
    }
  }

  return 'UNKNOWN';
}

/**
 * Retorna true se o dispositivo é suportado pelo app (G_PEDAL ou P_CHIP).
 */
export function isSupportedDevice(device: BLEDeviceRaw): boolean {
  return identifyDeviceType(device) !== 'UNKNOWN';
}

/**
 * Retorna um label amigável para exibição na UI.
 */
export function getDeviceTypeLabel(type: DeviceType): string {
  switch (type) {
    case 'G_PEDAL': return 'G Pedal B';
    case 'P_CHIP':  return 'P Tork ONE BT';
    default:        return 'Dispositivo desconhecido';
  }
}