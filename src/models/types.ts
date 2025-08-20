// Ortak tür: Uygulamada "ID" olarak kullandığımız değerlerin tipi 
// **Type Alias** (Tür takma adı): Var olan bir tipe isim vererek yeniden kullanmamızı sağlar
export type ID = string; // ID değerlerini string olarak tutuyoruz

// Kullanıcı modelinin tip tanımı 
export interface User {
    id: ID;
    username: string; 
    email: string;
    password: string;
    createdAt: string;      // ISO tarih (opsiyonel)
}

// Gönderi (post) modelinin tip tanımı
export interface Post{
    id: ID;
    userId: ID;             // foreign key gibi
    content: string;        
    createdAt: string;      // ISO tarih (oluşturulma zamanı)
}

// Takip ilişkisi modelinin tip tanımı 
export interface Follow {
    followerId: ID;          // Takip eden kullanıcı
    followingId: ID;        // Takip edilen kullanıcı
    createdAt: string;
}

// JWT içeriğinde taşıdığımız veri tipi (paylaşımlı kullanıma uygun)
// Not: generateToken.ts içinde benzer bir yerel tip tanımladıysan onu bununla değiştirebilirsin.
export interface JwtPayload {
  id: ID;                
  email: string;         
  iat?: number;          // Token oluşturulma zamanı (Unix time) — kütüphane ekler
  exp?: number;          // Token geçerlilik bitiş zamanı (Unix time) — kütüphane ekler
}

// Sayfalama (pagination) sorguları için ortak tip
// **Pagination**: Verileri sayfa sayfa döndürme tekniği
export interface PaginationQuery{
    page?: number;         // İstenen sayfa numarası (vars: 1)
    limit?: number;        // Sayfa başına kayıt sayısı (vars: 10; üst sınır konulabilir)
}


// Sayfalı sonuçlar için generic dönüş tipi 
// **Generic**: Tür parametresi alarak farklı tiplerle tekrar kullanılabilen yapı.
// Örn: PaginatedResult<Post> veya PaginatedResult<User>
export interface PaginatedResult<T> {
    data: T[];      // İstenen sayfanın veri dilimi
    page: number;   // Mevcut sayfa
    limit: number;  // Sayfa başına kayıt limiti 
    total: number;  // Toplam kayıt sayısı (tüm sayfalar)
}