import { BleManager, Device } from 'react-native-ble-plx';

import {
   NODE_BLE_BOARDID_CHAR_UUID,
   NODE_BLE_PUBKEY_CHAR_UUID,
   NODE_BLE_SERVICE_UUID
} from './nodeBleConstants';

function base64ToBytes(value: string | null | undefined): Uint8Array {
   if (!value) return new Uint8Array(0);
   const binary = globalThis.atob(value);
   const bytes = new Uint8Array(binary.length);
   for (let i = 0; i < binary.length; i++) bytes[i] = binary.charCodeAt(i);
   return bytes;
}

function bytesToString(bytes: Uint8Array): string {
   return new TextDecoder('utf-8').decode(bytes);
}

function stringToBase64(value: string): string {
   const bytes = new TextEncoder().encode(value);
   let binary = '';
   for (let i = 0; i < bytes.length; i++)
      binary += String.fromCharCode(bytes[i]);
   return globalThis.btoa(binary);
}

export interface NodeBleSession {
   device: Device;
   boardId: string;
   sendPublicKey: (pubKey: string) => Promise<void>;
   disconnect: () => Promise<void>;
}

export async function openNodeSession(
   bleManager: BleManager,
   device: Device
): Promise<NodeBleSession> {
   try {
      await device.requestMTU(247);
   } catch {
      // ignored
   }

   const ready = await device.discoverAllServicesAndCharacteristics();

   const boardIdChar = await ready.readCharacteristicForService(
      NODE_BLE_SERVICE_UUID,
      NODE_BLE_BOARDID_CHAR_UUID
   );
   const boardId = bytesToString(base64ToBytes(boardIdChar.value))
      .replace(/\0/g, '')
      .trim();
   if (!boardId) {
      throw new Error("Le node n'a pas renvoye d'identifiant.");
   }

   const sendPublicKey = async (pubKey: string) => {
      const encoded = stringToBase64(pubKey);
      await ready.writeCharacteristicWithResponseForService(
         NODE_BLE_SERVICE_UUID,
         NODE_BLE_PUBKEY_CHAR_UUID,
         encoded
      );
   };

   const disconnect = async () => {
      try {
         await bleManager.cancelDeviceConnection(ready.id);
      } catch {
         // already disconnected
      }
   };

   return { device: ready, boardId, sendPublicKey, disconnect };
}
