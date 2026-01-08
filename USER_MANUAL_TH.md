# คู่มือการใช้งานระบบจองตั๋วรถทัวร์ (Bus Booking System)

## 1. การติดตั้งและตั้งค่า (Installation & Setup)

### สิ่งที่ต้องมี (Prerequisites)
- Node.js (แนะนำเวอร์ชัน 16 หรือ 18)
- MySQL Database

### ขั้นตอนการติดตั้ง (Installation Steps)

1.  **Clone หรือดาวน์โหลดโปรเจกต์**
2.  **ตั้งค่าฐานข้อมูล (Database Setup)**
    - เปิด MySQL Workbench หรือ Terminal
    - สร้างฐานข้อมูลและตารางโดยใช้ไฟล์ `backend/schema.sql`
    - หรือรันคำสั่ง `node initDb.js` ในโฟลเดอร์ `backend` (ตรวจสอบให้แน่ใจว่าตั้งค่ารหัสผ่านใน `.env` หรือ `initDb.js` แล้ว)
    - หากต้องการข้อมูลทดสอบ (รถ, เส้นทาง) ให้รัน `node seedDb.js`

3.  **ตั้งค่า Backend**
    - เข้าไปที่โฟลเดอร์ `backend`
    - สร้างไฟล์ `.env` (ดูตัวอย่างจากโค้ด หรือใช้ค่า default)
    - ติดตั้ง dependencies:
      ```bash
      cd backend
      npm install
      ```
    - รันเซิร์ฟเวอร์:
      ```bash
      npm start
      ```
    - Server จะทำงานที่ `http://localhost:5000`

4.  **ตั้งค่า Frontend**
    - เข้าไปที่โฟลเดอร์ `frontend`
    - ติดตั้ง dependencies:
      ```bash
      cd frontend
      npm install
      ```
    - รันโปรเจกต์:
      ```bash
      npm run dev
      ```
    - เปิด Browser ไปที่ `http://localhost:5173`

---

## 2. วิธีการใช้งาน (User Guide)

### สำหรับผู้ใช้ทั่วไป (User)

1.  **การสมัครสมาชิกและเข้าสู่ระบบ (Register & Login)**
    - คลิกที่ "Register" เพื่อสมัครสมาชิก
    - กรอก Username, Email, Password
    - เมื่อสมัครเสร็จจะเด้งไปหน้า Login ให้กรอก Email และ Password เพื่อเข้าสู่ระบบ

2.  **การค้นหาเที่ยวรถ (Search Routes)**
    - ที่หน้าแรก (Home) เลือก "จังหวัดต้นทาง" (Origin) และ "จังหวัดปลายทาง" (Destination)
    - เลือก "วันที่เดินทาง" (Date)
    - คลิก "Search"
    - ระบบจะแสดงเที่ยวรถที่มีให้บริการ

3.  **การจองตั๋ว (Booking)**
    - เลือกเที่ยวรถที่ต้องการโดยคลิกปุ่ม "Select"
    - ระบุ "หมายเลขที่นั่ง" (Seat Number) ที่ต้องการ
    - คลิก "Proceed to Payment"

4.  **การชำระเงิน (Payment)**
    - เลือกวิธีชำระเงิน:
        - **PromptPay**: ระบบจะสร้าง QR Code ให้สแกน (จำลอง)
        - **Credit/Debit Card**: กรอกข้อมูลบัตร (จำลอง)
    - คลิก "Pay Now"
    - หากเลือก PromptPay ให้รอ QR Code ขึ้น แล้วคลิก "I have paid"

5.  **ตั๋วโดยสาร (E-Ticket)**
    - เมื่อชำระเงินสำเร็จ ระบบจะแสดง E-Ticket
    - สามารถสั่งพิมพ์ (Print) หรือบันทึกหน้าจอไว้เป็นหลักฐานได้

---

### สำหรับผู้ดูแลระบบ (Admin)

1.  **การเข้าถึงหน้า Admin**
    - ต้องใช้ User ที่มี Role เป็น `admin` ในฐานข้อมูล
    - (วิธีตั้งค่า: แก้ไขใน Database โดยรัน `UPDATE users SET role = 'admin' WHERE email = 'your_email@example.com';`)
    - เข้าไปที่เมนู "Admin Dashboard" (หรือ `/admin`)

2.  **การจัดการข้อมูล**
    - **Add Bus**: เพิ่มข้อมูลรถทัวร์ (ทะเบียน, ผู้ให้บริการ, ประเภท)
    - **Add Route**: เพิ่มเส้นทางเดินรถ (ต้นทาง, ปลายทาง, ราคา, ระยะเวลา)
    - **Add Schedule**: เพิ่มตารางเดินรถ (เลือกเส้นทาง, เลือกรถ, ระบุเวลาออก-ถึง)

---

## 3. การแก้ไขปัญหาเบื้องต้น (Troubleshooting)

- **Login ไม่ได้ / Server Error**: ตรวจสอบว่า Backend (`npm start`) รันอยู่หรือไม่ และตรวจสอบการเชื่อมต่อ Database ในไฟล์ `backend/.env`
- **ไม่เจอเที่ยวรถ**: ตรวจสอบว่ามีการเพิ่ม Route และ Schedule ในวันที่ค้นหาแล้วหรือไม่ (ใช้ Admin Dashboard หรือ `seedDb.js`)
- **QR Code ไม่ขึ้น**: ตรวจสอบการเชื่อมต่ออินเทอร์เน็ต (สำหรับการโหลด library) และดู Console log ของ Backend
