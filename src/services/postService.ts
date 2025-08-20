// src/services/postService.ts

import { posts, follows } from "../data/db"; // Geçici in-memory veri depoları
import { v4 as uuid } from "uuid"; // Benzersiz ID üretmek için UUID kütüphanesi
import { Post, PaginatedResult } from "../models/types"; // Post tipi (TypeScript interface)

// Yeni bir gönderi oluşturur
export function createPost(userId: string, content: string): Post {
  const post: Post = {
    id: uuid(), // Her gönderi için benzersiz ID
    userId, // Gönderiyi oluşturan kullanıcının ID'si
    content, // Gönderi içeriği
    createdAt: new Date().toISOString() // Oluşturulma zamanı (ISO formatında)
  };
  posts.push(post); // Gönderiyi in-memory dizisine ekle
  return post; // Oluşturulan gönderiyi döndür
}

// Tüm gönderileri sayfalama (pagination) ile listeleme
export function listPosts(page = 1, limit = 10): PaginatedResult<Post> {
  const start = (page - 1) * limit; // Başlangıç indexi
  const end = start + limit; // Bitiş indexi

  // Gönderileri tarihe göre sıralama (en yeni -> en eski)
  const ordered = [...posts].sort(
    (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
  );

  return {
    data: ordered.slice(start, end), // İlgili sayfanın verileri
    page, // Mevcut sayfa
    limit, // Sayfa başına kayıt limiti
    total: posts.length // Toplam gönderi sayısı
  };
}

// Belirli bir kullanıcının takip ettiği kişilerin gönderilerinden feed oluşturur
export function getFeedForUser(userId: string, page = 1, limit = 10): PaginatedResult<Post> {
  // Kullanıcının takip ettiği kişilerin ID'lerini al
  const followingIds = follows
    .filter(f => f.followerId === userId) // Sadece bu kullanıcının takip ettikleri
    .map(f => f.followingId); // Takip edilen kullanıcı ID'lerini çıkar

  // Takip edilen kişilerin gönderilerini filtrele ve sıralama yap
  const feedPosts = posts
    .filter(p => followingIds.includes(p.userId)) // Sadece takip edilen kullanıcıların gönderileri
    .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()); // Yeni -> Eski

  const start = (page - 1) * limit; // Başlangıç indexi
  const end = start + limit; // Bitiş indexi

  return {
    data: feedPosts.slice(start, end), // İlgili sayfanın verileri
    page, // Mevcut sayfa
    limit, // Sayfa başına kayıt limiti
    total: feedPosts.length // Toplam feed gönderi sayısı
  };
}
