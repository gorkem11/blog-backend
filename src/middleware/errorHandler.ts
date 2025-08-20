import { Request, Response, NextFunction } from "express";

// Özel hata sınıfı: AppError
// **Class**: Nesnelerin şablonudur
// Bu class ile durum kodu, mesaj ve opsiyonel ayrıntıları tek yerde taşırız
export class AppError extends Error { // AppError, yerleşik Error'dan türetilir
    status: number;     // HTTP durum kodu (400, 404, 500...)
    details: any;       // Ek hata ayrıntıları (doğrulama hataları listesi...)
    code?: string;      // Uygulamaya özgü kısa hata kodu ("VALIDATION_ERROR"...)
    
    constructor(message: string, status = 500, details?: any, code?: string) {
        super(message);             // Üst sınıf (Error) kurucusunu çağırır
        this.status = status;       // HTTP durum kodunu tara

        // exactOptionalPropertyTypes: true iken, opsiyonel alanlara sadece tanımlıysa ata
        if(typeof details !== "undefined"){ 
        this.details = details;     // Ek ayrıntıları ata (opsiyonel)
        }
        if(typeof code !== "undefined"){ 
        this.code = code;           // Kısa hata kodunu ata (opsiyonel)
        }
        Object.setPrototypeOf(this, AppError.prototype); // prototip zincirini düzelt
    }
}


// Doğrulama sonuçlarını merkezi ele alan ara katman 
// **express-validator** çıktısını okuyup geçersize 422 ile döndürür 
export function validate (
    req: Request,
    _res: Response,
    next: NextFunction 
) {
    // express-validator kullanım: controller öncesi kuralları yazıyoruz,
    // burada ise sonuçları okuyoruz (lazy import, yalnızca ihtiyaçta yüklenir)
    const { validationResult } = require("express-validator"); //CJJS uyumlu import
    const result = validationResult(req); // İstek için doğrulama sonucu

    if(result.isEmpty()) { // Hata yoksa bir sonrakine geç 
        return next();
    }

    // Hata varsa hepsini tek formata çevir 
    const errors = result.array().map((e: any) => ({
        field: e.path, // Hata alınan alan adı
        message: e.msg, // Kullanıcıya gösterilecek mesaj 
        value: e.value // Geçilen problemli değer 
    }));

    // 422 Unprocessable Entity ile AppError fırlat 
    return next(new AppError("Doğrulama hatası", 422, errors, "VALIDATION_ERROR"));
}

// Bulunmayan route'lar için ara katman 
// **Route**: URL + HTTP metodu eşleşmesi.
// Hiçbir route eşleşmediğinde 404 döndürür  
export function notFound(_req: Request, _res: Response, next: NextFunction){
    // İsteğe konu olan adres için route yoksa AppError üret 
    next(new AppError("Kaynak bulunamadı", 404, null, "NOT_FOUND"));
}

// Genel hata yakalıyıcı (en sonda .use() olarak eklenmeli)
// **Error Handler**: Zincirde fırlatılan veya next(err) ile iletilen hataları sonlandırır
// Tüm hataları tek JSON şemasında döndürür; prod/dev davranışı ayrıştırılabilir
export function errorHandler(
    err: any,       // Gelebilecek her tür hata
    _req: Request,  // İstk (kullanılmıyor ama imza gereği alınır)
    res: Response, // Yanıt nesnesi 
    __next: NextFunction //  Bir sonraki (kullanılmıyor, terminal middleware)
) {
    // appError türünde ise kendi alanlarını, değilse varsayılanları kullan
    const status = err instanceof AppError ? err.status : (err.status || 500);
    const code = err instanceof AppError ? err.code: (err.code || "INTERNAL_ERROR");
    const message = 
        err instanceof AppError
        ? err.message
        : (err.message || "Bilinmeyen bir hata oluştu");
        
    // İsteğe bağlı: geliştirme sırasında stack bilgisini göstersin mi?
    const isDev = process.env.NODE_ENV !== "production"; 
    const payload: any = {
        error: {
            message,    // Hata mesajı (kullanıcı dostu)
            code,       // Kısa uygulaması hata kodu 
            status      // HTTP durum kodu 
        }
    };

    // AppError.details varsa, örn. doğrulama detaylarını ekle
    if(err instanceof AppError && err.details) {
        payload.error.details = err.details; // Ayrıntılı doğrulama hataları 
    }

    // Geliştirme ortamında stack bilgisini ekleyelim (güvenlik nedeniyle prod'da gizlenir)
    if (isDev && err.stack){
        payload.error.stack = err.stack // **Stack Trace**: Hatanın çağrı zinciri
    }

    // Yanıtı tek noktadan döndür 
    return res.status(status).json(payload);
}