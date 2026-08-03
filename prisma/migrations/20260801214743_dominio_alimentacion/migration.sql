-- CreateEnum
CREATE TYPE "tipo_comida" AS ENUM ('DESAYUNO', 'ALMUERZO', 'CENA', 'SNACK');

-- CreateTable
CREATE TABLE "meta_nutricional" (
    "id" TEXT NOT NULL,
    "calorias" INTEGER,
    "proteina" INTEGER,
    "carbohidratos" INTEGER,
    "grasa" INTEGER,
    "actualizadoEn" TIMESTAMP(3) NOT NULL,
    "userId" TEXT NOT NULL,

    CONSTRAINT "meta_nutricional_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "registro_comida" (
    "id" TEXT NOT NULL,
    "fecha" DATE NOT NULL,
    "tipo" "tipo_comida" NOT NULL,
    "descripcion" TEXT NOT NULL,
    "calorias" INTEGER,
    "proteina" INTEGER,
    "carbohidratos" INTEGER,
    "grasa" INTEGER,
    "creadoEn" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "userId" TEXT NOT NULL,

    CONSTRAINT "registro_comida_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "meta_nutricional_userId_key" ON "meta_nutricional"("userId");

-- CreateIndex
CREATE INDEX "registro_comida_userId_fecha_idx" ON "registro_comida"("userId", "fecha");

-- AddForeignKey
ALTER TABLE "meta_nutricional" ADD CONSTRAINT "meta_nutricional_userId_fkey" FOREIGN KEY ("userId") REFERENCES "user"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "registro_comida" ADD CONSTRAINT "registro_comida_userId_fkey" FOREIGN KEY ("userId") REFERENCES "user"("id") ON DELETE CASCADE ON UPDATE CASCADE;
