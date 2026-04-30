#include <WiFi.h>
#include <Firebase_ESP_Client.h>
#include <addons/TokenHelper.h>

#define WIFI_SSID "Robozz Lab"
#define WIFI_PASSWORD "Robotics@cloud"
#define API_KEY "AIzaSyDt1d8AA7GcaT56v_H7vM0EgUMxPyqESHo"
#define PROJECT_ID "esp32-device-manager"
#define SERIAL_NUMBER "RZ-ESP32-0004"

#define LED_PIN 2

FirebaseData fbdo;
FirebaseAuth auth;
FirebaseConfig config;

void setup() {
  Serial.begin(115200);
  pinMode(LED_PIN, OUTPUT);

  WiFi.begin(WIFI_SSID, WIFI_PASSWORD);
  Serial.print("WiFi connecting");
  while (WiFi.status() != WL_CONNECTED) {
    delay(500);
    Serial.print(".");
  }
  Serial.println("\nWiFi Connected!");

  config.api_key = API_KEY;
  config.token_status_callback = tokenStatusCallback;

  auth.user.email = "test@gmail.com";
  auth.user.password = "test123456";

  Firebase.begin(&config, &auth);
  Firebase.reconnectWiFi(true);
  Serial.println("Firebase Connected!");
}

void loop() {
  if (Firebase.ready()) {
    if (Firebase.Firestore.getDocument(&fbdo, PROJECT_ID, "",
        ("devices/" + String(SERIAL_NUMBER)).c_str(), "led")) {

      String payload = fbdo.payload();

      if (payload.indexOf("\"ON\"") > 0) {
        digitalWrite(LED_PIN, HIGH);
        Serial.println("LED ON ✓");
      } else if (payload.indexOf("\"OFF\"") > 0) {
        digitalWrite(LED_PIN, LOW);
        Serial.println("LED OFF ✓");
      }
    }
  }
  delay(2000);
}