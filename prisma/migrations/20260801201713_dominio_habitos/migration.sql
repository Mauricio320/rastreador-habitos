-- CreateEnum
CREATE TYPE "estado_registro" AS ENUM ('CUMPLIDO', 'FALLADO');

-- CreateTable
CREATE TABLE "habito" (
    "id" TEXT NOT NULL,
    "nombre" TEXT NOT NULL,
    "meta" INTEGER,
    "orden" INTEGER NOT NULL DEFAULT 0,
    "activo" BOOLEAN NOT NULL DEFAULT true,
    "creadoEn" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "userId" TEXT NOT NULL,

    CONSTRAINT "habito_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "registro_habito" (
    "id" TEXT NOT NULL,
    "fecha" DATE NOT NULL,
    "estado" "estado_registro" NOT NULL,
    "habitoId" TEXT NOT NULL,

    CONSTRAINT "registro_habito_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "objetivo" (
    "id" TEXT NOT NULL,
    "etiqueta" TEXT NOT NULL,
    "cumplido" BOOLEAN NOT NULL DEFAULT false,
    "anio" INTEGER NOT NULL,
    "mes" INTEGER NOT NULL,
    "creadoEn" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "userId" TEXT NOT NULL,

    CONSTRAINT "objetivo_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "nota_mensual" (
    "id" TEXT NOT NULL,
    "contenido" TEXT NOT NULL DEFAULT '',
    "anio" INTEGER NOT NULL,
    "mes" INTEGER NOT NULL,
    "actualizadoEn" TIMESTAMP(3) NOT NULL,
    "userId" TEXT NOT NULL,

    CONSTRAINT "nota_mensual_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "habito_userId_activo_orden_idx" ON "habito"("userId", "activo", "orden");

-- CreateIndex
CREATE UNIQUE INDEX "registro_habito_habitoId_fecha_key" ON "registro_habito"("habitoId", "fecha");

-- CreateIndex
CREATE INDEX "objetivo_userId_anio_mes_idx" ON "objetivo"("userId", "anio", "mes");

-- CreateIndex
CREATE UNIQUE INDEX "nota_mensual_userId_anio_mes_key" ON "nota_mensual"("userId", "anio", "mes");

-- AddForeignKey
ALTER TABLE "habito" ADD CONSTRAINT "habito_userId_fkey" FOREIGN KEY ("userId") REFERENCES "user"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "registro_habito" ADD CONSTRAINT "registro_habito_habitoId_fkey" FOREIGN KEY ("habitoId") REFERENCES "habito"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "objetivo" ADD CONSTRAINT "objetivo_userId_fkey" FOREIGN KEY ("userId") REFERENCES "user"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "nota_mensual" ADD CONSTRAINT "nota_mensual_userId_fkey" FOREIGN KEY ("userId") REFERENCES "user"("id") ON DELETE CASCADE ON UPDATE CASCADE;
