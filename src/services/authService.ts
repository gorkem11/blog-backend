import { users } from "../data/db"; 
import { User, JwtPayload } from "../models/types";
import { v4 as uuid } from "uuid";
import bcrypt from "bcryptjs";
import { AppError } from "../middleware/errorHandler";
import { generateToken } from "../utils/generateToken";

// Not: **Service** (İş Mantığı Katmanı) olarak controller'ları 
// sade tutar ve tekrar kullanılabilir kuralları burada toplar


// Kullanıcı kayıt (register) girdi tipini tanımlayalım 
export interface RegisterInput{
    username: string;
    email: string;
    password: string;
}


// Kullanıcı giriş (login) girdi tipini tanımlayalım 
export interface LoginInput {
    email: string
    password: string;
}

// Controller'a dönülecek standart sonuç tipini tanımlayalım 
export interface AuthResult {
    token: string;
    user: {
        id: string;
        username: string;
        email: string;
    };
}

// Kayıt işlemi (regisster)
export async function registerUser(input: RegisterInput): Promise<AuthResult> {
    const { username, email, password } = input; // Girdiyi parçalara ayır

    const exists = users.find(u => u.email === email); 
    if(exists) {
        throw new AppError("Email already in use", 400, null, "EMAIL_IN_USE")
    }

    const hashed = await bcrypt.hash(password, 10); // **Hash** (Tek Yönlü Şifreleme): Şifreyi salt ile güvenli şekilde dönüştür
    const user: User = { // Yeni kullanıcı nesnesi 
        id: uuid(),
        username,
        email,
        password: hashed, // Hashlenmiş şifre (asla düz metin tutmayız)
        createdAt: new Date().toISOString()
    };

    users.push(user);

    const payload: JwtPayload = { id: user.id, email: user.email }; // Token içine koyulacak mini bilgi paketi 
    const token = generateToken(payload);

    return { // Controller'a döneceğimiz güvenli çıktı
        token,
        user: {id: user.id, username: user.username, email: user.email}
    };
    
}


// Giriş işlemi (login)
export async function loginUser(input: LoginInput): Promise<AuthResult> {
    const {email, password } = input; // Girdiyi al

    const user = users.find(u => u.email === email);
    if(!user) {
        throw new AppError("Invalid credentials", 401, null, "INVALID_CREDENTIALS");
    }
    
    const ok = await bcrypt.compare(password, user.password); // **Compare**: Düz metin şifre ile hash'i karşılaştır
    if(!ok) {
        throw new AppError("Invalid credentials", 401, null, "INVALID_CREDENTIALS");
    }

    const payload: JwtPayload = {id: user.id, email: user.email}; 
    const token = generateToken(payload); 

    return {
        token,
        user: { id: user.id, username: user.username, email: user.email}
    };
}

// Me (oturum sahibi) bilgisi 
export function getMe(userId: string) { // Basit okuma işlemi; asenkron olmaya gerek yok
    const user = users.find(u => u.id === userId);
    if(!user) {
        throw new AppError("User not found", 404, null, "USER_NOT_FOUND");
    }    
    return {id: user.id, username: user.username, email: user.email}
}