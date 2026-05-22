// GATT UUIDs exposed by the node firmware. Keep in sync with
// node-firmware/include/BLENode/BLENode.h.

export const NODE_BLE_SERVICE_UUID = 'e7c0b000-7a91-4f3d-9bee-2c1c5fa8b3a1';
export const NODE_BLE_BOARDID_CHAR_UUID =
   'e7c0b001-7a91-4f3d-9bee-2c1c5fa8b3a1';
// Write-only: mobile writes the server public key (hex string) after /node/register
export const NODE_BLE_PUBKEY_CHAR_UUID = 'e7c0b002-7a91-4f3d-9bee-2c1c5fa8b3a1';

export const NODE_BLE_LOCAL_NAME_PREFIX = 'SK-Node';
