// GATT UUIDs exposed by the hub firmware. Keep in sync with
// hub-firmware/include/BLEHub/BLEHub.h.

export const HUB_BLE_SERVICE_UUID = 'e7c0a000-7a91-4f3d-9bee-2c1c5fa8b3a1';
export const HUB_BLE_BOARDID_CHAR_UUID = 'e7c0a001-7a91-4f3d-9bee-2c1c5fa8b3a1';
export const HUB_BLE_CREDS_CHAR_UUID = 'e7c0a002-7a91-4f3d-9bee-2c1c5fa8b3a1';
export const HUB_BLE_STATUS_CHAR_UUID = 'e7c0a003-7a91-4f3d-9bee-2c1c5fa8b3a1';

export const HUB_BLE_LOCAL_NAME_PREFIX = 'SK-Hub';

// Single-byte status codes notified via HUB_BLE_STATUS_CHAR_UUID.
export const HUB_BLE_STATUS = {
   IDLE: 0x00,
   PENDING: 0x01,
   SUCCESS: 0x02,
   FAILURE: 0x03
} as const;

export type HubBleStatus = (typeof HUB_BLE_STATUS)[keyof typeof HUB_BLE_STATUS];
