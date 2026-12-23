-- Skema basis data PostgreSQL untuk Bahas Kampus
-- Disinkronkan dengan struktur tabel pada database: bahas_kampus

CREATE TABLE IF NOT EXISTS public.topics
(
    id SERIAL NOT NULL,
    name VARCHAR(100) NOT NULL,
    created_by VARCHAR(100),
    created_at TIMESTAMP WITHOUT TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT topics_pkey PRIMARY KEY (id),
    CONSTRAINT topics_name_key UNIQUE (name)
);

CREATE TABLE IF NOT EXISTS public.posts
(
    id SERIAL NOT NULL,
    topic_id INTEGER NOT NULL,
    author VARCHAR(100) NOT NULL,
    title VARCHAR(200) NOT NULL,
    content TEXT NOT NULL,
    image_url TEXT,
    created_at TIMESTAMP WITHOUT TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT posts_pkey PRIMARY KEY (id),
    CONSTRAINT posts_topic_id_fkey FOREIGN KEY (topic_id)
        REFERENCES public.topics (id) MATCH SIMPLE
        ON UPDATE NO ACTION
        ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS public.comments
(
    id SERIAL NOT NULL,
    post_id INTEGER NOT NULL,
    parent_comment_id INTEGER,
    author VARCHAR(100) NOT NULL,
    text TEXT NOT NULL,
    created_at TIMESTAMP WITHOUT TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT comments_pkey PRIMARY KEY (id),
    CONSTRAINT comments_parent_comment_id_fkey FOREIGN KEY (parent_comment_id)
        REFERENCES public.comments (id) MATCH SIMPLE
        ON UPDATE NO ACTION
        ON DELETE CASCADE,
    CONSTRAINT comments_post_id_fkey FOREIGN KEY (post_id)
        REFERENCES public.posts (id) MATCH SIMPLE
        ON UPDATE NO ACTION
        ON DELETE CASCADE
);

CREATE INDEX IF NOT EXISTS idx_posts_topic_id ON public.posts (topic_id);
CREATE INDEX IF NOT EXISTS idx_posts_created_at ON public.posts (created_at DESC);
CREATE INDEX IF NOT EXISTS idx_comments_post_id ON public.comments (post_id);
CREATE INDEX IF NOT EXISTS idx_comments_parent_comment_id ON public.comments (parent_comment_id);
