/*
  Warnings:

  - You are about to drop the `users` table. If the table is not empty, all the data it contains will be lost.

*/
-- DropTable
DROP TABLE "users";

-- CreateTable
CREATE TABLE "tb_user" (
    "id_user" SERIAL NOT NULL,
    "name_user" VARCHAR(100) NOT NULL,
    "role" VARCHAR(20) NOT NULL DEFAULT 'user',
    "password" VARCHAR(255) NOT NULL,
    "no_telp" VARCHAR(20),
    "gmail" VARCHAR(150) NOT NULL,
    "created_at" TIMESTAMP(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "update_at" TIMESTAMP(6) NOT NULL,

    CONSTRAINT "tb_user_pkey" PRIMARY KEY ("id_user")
);

-- CreateTable
CREATE TABLE "tb_brand_laptop" (
    "id_brand" SERIAL NOT NULL,
    "name_brand" VARCHAR(100) NOT NULL,
    "create_at" TIMESTAMP(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "update_at" TIMESTAMP(6) NOT NULL,

    CONSTRAINT "tb_brand_laptop_pkey" PRIMARY KEY ("id_brand")
);

-- CreateTable
CREATE TABLE "tb_laptop" (
    "id_laptop" SERIAL NOT NULL,
    "brand_id" INTEGER NOT NULL,
    "name_laptop" VARCHAR(150) NOT NULL,
    "price_laptop" INTEGER NOT NULL,
    "stok" INTEGER NOT NULL DEFAULT 0,
    "image" VARCHAR(255),
    "spek" TEXT,
    "create_at" TIMESTAMP(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "update_at" TIMESTAMP(6) NOT NULL,

    CONSTRAINT "tb_laptop_pkey" PRIMARY KEY ("id_laptop")
);

-- CreateTable
CREATE TABLE "tb_cabang" (
    "id_toko" SERIAL NOT NULL,
    "alamat_toko" VARCHAR(255) NOT NULL,
    "create_at" TIMESTAMP(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "update_at" TIMESTAMP(6) NOT NULL,

    CONSTRAINT "tb_cabang_pkey" PRIMARY KEY ("id_toko")
);

-- CreateTable
CREATE TABLE "tb_pelayan" (
    "id_pelayan" SERIAL NOT NULL,
    "nama_pelayan" VARCHAR(100) NOT NULL,
    "alamat_pelayan" VARCHAR(255),
    "no_telp_pelayan" VARCHAR(20),
    "create_at" TIMESTAMP(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "update_at" TIMESTAMP(6) NOT NULL,

    CONSTRAINT "tb_pelayan_pkey" PRIMARY KEY ("id_pelayan")
);

-- CreateTable
CREATE TABLE "tb_log_transaction" (
    "id_log_transaction" SERIAL NOT NULL,
    "user_id" INTEGER NOT NULL,
    "laptop_id" INTEGER NOT NULL,
    "quantity" INTEGER NOT NULL,
    "total_price" INTEGER NOT NULL,
    "Payment_method" VARCHAR(50) NOT NULL,
    "id_pelayan" INTEGER NOT NULL,
    "toko_id" INTEGER NOT NULL,
    "create_at" TIMESTAMP(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "update_at" TIMESTAMP(6) NOT NULL,

    CONSTRAINT "tb_log_transaction_pkey" PRIMARY KEY ("id_log_transaction")
);

-- CreateIndex
CREATE UNIQUE INDEX "tb_user_gmail_key" ON "tb_user"("gmail");

-- CreateIndex
CREATE UNIQUE INDEX "tb_brand_laptop_name_brand_key" ON "tb_brand_laptop"("name_brand");

-- CreateIndex
CREATE INDEX "tb_laptop_brand_id_idx" ON "tb_laptop"("brand_id");

-- CreateIndex
CREATE INDEX "tb_log_transaction_user_id_idx" ON "tb_log_transaction"("user_id");

-- CreateIndex
CREATE INDEX "tb_log_transaction_laptop_id_idx" ON "tb_log_transaction"("laptop_id");

-- AddForeignKey
ALTER TABLE "tb_laptop" ADD CONSTRAINT "tb_laptop_brand_id_fkey" FOREIGN KEY ("brand_id") REFERENCES "tb_brand_laptop"("id_brand") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "tb_log_transaction" ADD CONSTRAINT "tb_log_transaction_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "tb_user"("id_user") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "tb_log_transaction" ADD CONSTRAINT "tb_log_transaction_laptop_id_fkey" FOREIGN KEY ("laptop_id") REFERENCES "tb_laptop"("id_laptop") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "tb_log_transaction" ADD CONSTRAINT "tb_log_transaction_id_pelayan_fkey" FOREIGN KEY ("id_pelayan") REFERENCES "tb_pelayan"("id_pelayan") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "tb_log_transaction" ADD CONSTRAINT "tb_log_transaction_toko_id_fkey" FOREIGN KEY ("toko_id") REFERENCES "tb_cabang"("id_toko") ON DELETE RESTRICT ON UPDATE CASCADE;
