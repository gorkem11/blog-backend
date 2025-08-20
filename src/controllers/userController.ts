import { Response } from "express"; // Express tipi
import { followUser } from "../services/userService"; // Takip etme servisi
import { AuthRequest } from "../middleware/authMiddleware"; // Genişletilmiş request tipi

// Bir kullanıcıyı takip etme controller'ı
export function follow(req: AuthRequest<{ id: string }>, res: Response) {
  const me = req.user; // authMiddleware sayesinde kullanıcı bilgisi eklendi
  if (!me) return res.status(401).json({ error: "Unauthorized" });

  const { id: targetId } = req.params; // Takip edilecek kullanıcının ID'si URL'den alınır
  try {
    followUser(me.id, targetId); // Servis çağrılır
    return res.status(204).send(); // Başarılı işlem, içerik döndürülmez
  } catch (err: any) {
    return res.status(err.status || 500).json({ error: err.message });
  }
}
