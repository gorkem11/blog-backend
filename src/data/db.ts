// Tipleri içe aktar: Uygulama genelinde tek bir kaynaktan tip kullanmak hata riskini azaltır
import type { User, Post, Follow, ID } from "../models/types";

// Kullanıcıları tutan in-memory dizi
// In-memory: Veriler RAM üzerinde tutulur; uygulama kapanınca silinir.
export const users: User[] = []; // Örn. register olduğunda yeni kullanıcı buraya eklenecek


// Gönderileri tutan in-memory dizi 
export const posts: Post[] = []; // Örn. POST /posts ile oluşturulan gönderiler burada tutulut


// Takip ilişkilerini tutan in-memory dizi
// followerId (takip eden) -> followingId (takip edilem)
export const follows: Follow[] = []; // Örn. POST /users/:id/follow ile ilişki burada tutulur


/*
Hafif Repository Katmanı  (OPSİYONEL - Halihazırda ana dosyalarımızda olduğu için yazılmadı)
Amaç: Dizilere doğrudan erişmek yerine küçük yardımcı fonksiyonlarla 
      daha okunabilir ve test edilebilir bir arayüz sağlamak. 
      (Servisler mevcut exportları kullandığı için geriye dönük uyum korunur)
*/


/*
Geliştirme Kolaylığı: Basit Seed / Reset Yardımcıları (opsiyonel)
Not: Test veya demo sırasında faydalıdır. Prod oramda kullanılmaz
*/


// Tüm in-memory verileri sıfırlanır
export function resetAll(): void {
    users.length = 0; // Kullanıcı dizisini boşalt
    posts.length = 0; 
    follows.length = 0; 
}

// Basit bir "seed" işlemi için yer tutucu 
export function seedDemoData(): void {
    const u: User = {id: "u1", username: "demo", email: "demo@mail", password: "hashed", createdAt: new Date().toISOString()};
    users.push(u);
    posts.push({id: "p1", userId: "u1", content: "Merhaba!", createdAt: new Date().toISOString() });
}