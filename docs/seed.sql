-- Data awal (seed) opsional untuk Bahas Kampus

INSERT INTO public.topics (name, created_by)
VALUES
    ('Pemrograman Web', 'admin'),
    ('Basis Data', 'admin'),
    ('Info Kuliah & Praktikum', 'admin'),
    ('jadwal kuliah', 'admin'),
    ('kepemilikan data', 'admin')
ON CONFLICT (name) DO NOTHING;

-- Contoh postingan awal (opsional, sesuaikan topic_id bila perlu)
INSERT INTO public.posts (topic_id, author, title, content)
SELECT t.id, 'Raka', 'tahun ajar baru', '2026'
FROM public.topics t
WHERE t.name = 'jadwal kuliah'
  AND NOT EXISTS (
      SELECT 1 FROM public.posts p
      WHERE p.title = 'tahun ajar baru' AND p.author = 'Raka'
  );
