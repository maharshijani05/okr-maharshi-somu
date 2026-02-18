CREATE
EXTENSION IF NOT EXISTS vector;
CREATE TABLE "OkrEmbedding"
(
    id        SERIAL PRIMARY KEY,
    embedding VECTOR(3072)
);