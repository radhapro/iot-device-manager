// #include <WiFi.h>
// #include "esp_mac.h"

// void setup() {
//   Serial.begin(115200);
//   delay(1000);

//   uint8_t mac[6];
//   esp_efuse_mac_get_default(mac);

//   Serial.println("=============================");
//   Serial.println("   ESP32 Device ID Reader    ");
//   Serial.println("=============================");

//   uint64_t chipId = ESP.getEfuseMac();
//   Serial.print("Chip ID (HEX): ");
//   Serial.printf("%04X%08X\n", (uint16_t)(chipId >> 32), (uint32_t)chipId);

//   Serial.print("MAC Address:   ");
//   Serial.printf("%02X:%02X:%02X:%02X:%02X:%02X\n",
//     mac[0], mac[1], mac[2], mac[3], mac[4], mac[5]);

//   Serial.println("=============================");
//   Serial.println("Copy these values to Excel.");
//   Serial.println("=============================");
// }

// void loop() {
//   delay(10000);
// }