# master.py — Ek hi script, sab kuch!
import serial
import serial.tools.list_ports
import openpyxl
import qrcode
import firebase_admin
from firebase_admin import credentials, firestore
from datetime import datetime
import os
import time

# ===== CONFIG =====
EXCEL_FILE = r"D:\IoT_Master\device_registry.xlsx"
QR_FOLDER  = r"D:\IoT_Master\QR_Codes"
SERVICE_ACCOUNT = r"D:\IoT_Master\serviceAccount.json"
WEBAPP_URL = "http://192.168.29.154:5174/claim"
BAUD_RATE  = 115200
# ==================

# Firebase connect
cred = credentials.Certificate(SERVICE_ACCOUNT)
firebase_admin.initialize_app(cred)
db = firestore.client()

# QR folder banao
os.makedirs(QR_FOLDER, exist_ok=True)

# Excel setup
if os.path.exists(EXCEL_FILE):
    wb = openpyxl.load_workbook(EXCEL_FILE)
    ws = wb.active
else:
    wb = openpyxl.Workbook()
    ws = wb.active
    ws.title = "Device Registry"
    ws.append(["Serial Number","Chip ID","MAC Address",
                "Device Type","Date Added","QR URL"])

def find_port():
    ports = serial.tools.list_ports.comports()
    print("\nAvailable ports:")
    for i, p in enumerate(ports):
        print(f"  [{i}] {p.device} — {p.description}")
    choice = int(input("Port select karo: "))
    return ports[choice].device

def read_ids(port):
    chip_id = None
    mac = None
    print(f"ESP32 reset karo (RST button)...")
    with serial.Serial(port, BAUD_RATE, timeout=10) as ser:
        for _ in range(30):
            line = ser.readline().decode('utf-8', errors='ignore').strip()
            print(f"  > {line}")
            if "Chip ID" in line:
                chip_id = line.split(": ")[-1].strip()
            elif "MAC Address" in line:
                mac = line.split(": ")[-1].strip()
            if chip_id and mac:
                break
    return chip_id, mac

def get_serial_number(device_type):
    count = ws.max_row  # header ke baad
    prefix = {
        "ESP32": "RZ-ESP32",
        "STM32": "RZ-STM32",
        "nRF":   "RZ-NRF",
        "Arduino": "RZ-ARD"
    }.get(device_type, "RZ-DEV")
    return f"{prefix}-{count:04d}"

def add_device():
    print("\n" + "="*40)
    print("DEVICE TYPE SELECT KARO:")
    print("  [1] ESP32")
    print("  [2] STM32")
    print("  [3] nRF")
    print("  [4] Arduino")
    choice = input("Choice: ").strip()
    device_type = {"1":"ESP32","2":"STM32","3":"nRF","4":"Arduino"}.get(choice,"ESP32")

    port = find_port()
    chip_id, mac = read_ids(port)

    if not chip_id or not mac:
        print("❌ ID nahi mili! Check karo.")
        return

    serial_no = get_serial_number(device_type)
    qr_url    = f"{WEBAPP_URL}?sn={serial_no}"
    date_now  = datetime.now().strftime("%Y-%m-%d %H:%M")

    # Excel mein save
    ws.append([serial_no, chip_id, mac, device_type, date_now, qr_url])
    wb.save(EXCEL_FILE)

    # QR generate
    qr = qrcode.make(qr_url)
    qr.save(os.path.join(QR_FOLDER, f"{serial_no}.png"))

    # Firebase upload
    db.collection("devices").document(serial_no).set({
        "serial_number": serial_no,
        "chip_id":       chip_id,
        "mac_address":   mac,
        "device_type":   device_type,
        "date_added":    date_now,
        "qr_url":        qr_url,
        "status":        "unregistered",
        "owner":         None,
        "led":           "OFF"
    })

    print(f"\n✅ Done!")
    print(f"   Serial No : {serial_no}")
    print(f"   Chip ID   : {chip_id}")
    print(f"   MAC       : {mac}")
    print(f"   QR URL    : {qr_url}")

# Main loop
print("="*40)
print("   IoT Master Device Registration")
print("="*40)


while True:
    add_device()
    again = input("\nAur device add karna hai? (y/n): ").strip().lower()
    if again != 'y':
        print("\n✅ Sab devices registered! Excel + QR + Firebase — sab ready!")
        break