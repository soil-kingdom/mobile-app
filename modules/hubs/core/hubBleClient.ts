import { BleManager, Characteristic, Device } from 'react-native-ble-plx';

import {
   HUB_BLE_BOARDID_CHAR_UUID,
   HUB_BLE_CREDS_CHAR_UUID,
   HUB_BLE_SERVICE_UUID,
   HUB_BLE_STATUS,
   HUB_BLE_STATUS_CHAR_UUID,
   HubBleStatus
} from './hubBleConstants';

const ENROLLMENT_TIMEOUT_MS = 45_000;

// react-native-ble-plx returns base64-encoded characteristic values. We
// decode them by hand to avoid pulling in the `buffer` polyfill.

function base64ToBytes(value: string | null | undefined): Uint8Array {
   if (!value) return new Uint8Array(0);
   const binary = globalThis.atob(value);
   const bytes = new Uint8Array(binary.length);
   for (let i = 0; i < binary.length; i++) bytes[i] = binary.charCodeAt(i);
   return bytes;
}

function bytesToBase64(bytes: Uint8Array): string {
   let binary = '';
   for (let i = 0; i < bytes.length; i++) {
      binary += String.fromCharCode(bytes[i]);
   }
   return globalThis.btoa(binary);
}

function stringToBase64(value: string): string {
   const bytes = new TextEncoder().encode(value);
   return bytesToBase64(bytes);
}

function bytesToString(bytes: Uint8Array): string {
   return new TextDecoder('utf-8').decode(bytes);
}

function readStatusByte(characteristic: Characteristic | null): HubBleStatus {
   const bytes = base64ToBytes(characteristic?.value);
   if (bytes.length === 0) return HUB_BLE_STATUS.IDLE;
   return bytes[0] as HubBleStatus;
}

export interface HubBleSession {
   device: Device;
   boardId: string;
   sendCredentials: (ssid: string, password: string) => Promise<HubBleStatus>;
   disconnect: () => Promise<void>;
}

// Discover services and read the boardId characteristic. The caller already
// obtained `device` via `bleManager.connectToDevice(...)`.
export async function openHubSession(
   bleManager: BleManager,
   device: Device
): Promise<HubBleSession> {
   // Best-effort MTU negotiation so the ~120-byte credentials JSON fits in
   // a single ATT write. The firmware falls back to long writes otherwise.
   try {
      await device.requestMTU(247);
   } catch {
      // ignored
   }

   const ready = await device.discoverAllServicesAndCharacteristics();

   const boardIdChar = await ready.readCharacteristicForService(
      HUB_BLE_SERVICE_UUID,
      HUB_BLE_BOARDID_CHAR_UUID
   );
   const boardId = bytesToString(base64ToBytes(boardIdChar.value))
      .replace(/\0/g, '')
      .trim();
   if (!boardId) {
      throw new Error('Le hub n’a pas renvoyé d’identifiant.');
   }

   const sendCredentials = (ssid: string, password: string) =>
      writeCredentialsAndAwaitStatus(bleManager, ready, ssid, password);

   const disconnect = async () => {
      try {
         await bleManager.cancelDeviceConnection(ready.id);
      } catch {
         // already disconnected
      }
   };

   return { device: ready, boardId, sendCredentials, disconnect };
}

// Subscribes to the status characteristic, writes the credentials payload
// then resolves on the first SUCCESS / FAILURE notification (or rejects on
// timeout / BLE error).
//
// The hub firmware writes STATUS_SUCCESS then immediately calls BLE.end() to
// free the NINA module for WiFi. This creates a race: the disconnect event
// can arrive before the notification. Once credentials have been successfully
// written, a BLE disconnect is therefore treated as SUCCESS — it means the hub
// received the payload and is now testing the WiFi connection.
async function writeCredentialsAndAwaitStatus(
   bleManager: BleManager,
   device: Device,
   ssid: string,
   password: string
): Promise<HubBleStatus> {
   const payload = JSON.stringify({ ssid, password });
   const encoded = stringToBase64(payload);

   return new Promise<HubBleStatus>((resolve, reject) => {
      let finished = false;
      // Set to true once the write characteristic call succeeds, meaning the
      // hub has received the credentials.
      let credentialsSent = false;

      const finishWith = (action: () => void) => {
         finished = true;
         clearTimeout(timeout);
         subscription.remove();
         action();
      };

      const subscription = bleManager.monitorCharacteristicForDevice(
         device.id,
         HUB_BLE_SERVICE_UUID,
         HUB_BLE_STATUS_CHAR_UUID,
         (error, characteristic) => {
            if (finished) return;
            if (error) {
               // If credentials were already sent, the hub cutting BLE is the
               // expected behaviour (it shuts down BLE to test WiFi). Treat
               // the disconnect as a success instead of surfacing an error.
               if (credentialsSent) {
                  finishWith(() => resolve(HUB_BLE_STATUS.SUCCESS));
               } else {
                  finishWith(() => reject(error));
               }
               return;
            }
            const status = readStatusByte(characteristic);
            if (
               status === HUB_BLE_STATUS.SUCCESS ||
               status === HUB_BLE_STATUS.FAILURE
            ) {
               finishWith(() => resolve(status));
            }
         }
      );

      const timeout = setTimeout(() => {
         finishWith(() => reject(new Error('Le hub n’a pas répondu à temps.')));
      }, ENROLLMENT_TIMEOUT_MS);

      device
         .writeCharacteristicWithResponseForService(
            HUB_BLE_SERVICE_UUID,
            HUB_BLE_CREDS_CHAR_UUID,
            encoded
         )
         .then(() => {
            credentialsSent = true;
         })
         .catch(err => {
            if (finished) return;
            finishWith(() => reject(err));
         });
   });
}
