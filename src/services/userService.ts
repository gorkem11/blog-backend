import { users, follows } from "../data/db"; // In-memory kullanıcı ve takip listeleri
import { User } from "../models/types"; // Kullanıcı tipi

// Kullanıcıyı ID ile bulur
export function findUserById(id: string): User | undefined {
  return users.find(u => u.id === id);
}

// Bir kullanıcıyı takip etme fonksiyonu
export function followUser(followerId: string, followingId: string) {
  // Kendi kendini takip edemez
  if (followerId === followingId) {
    const err: any = new Error("You cannot follow yourself");
    err.status = 400;
    throw err;
  }

  // Takip edilecek kullanıcı var mı?
  const target = findUserById(followingId);
  if (!target) {
    const err: any = new Error("User to follow not found");
    err.status = 404;
    throw err;
  }

  // Zaten takip ediyorsa tekrar ekleme
  const exists = follows.some(
    f => f.followerId === followerId && f.followingId === followingId
  );
  if (exists) return;

  // Yeni takip ilişkisini ekle
  follows.push({ 
    followerId, 
    followingId,
    createdAt: new Date().toISOString(),
  });
}
