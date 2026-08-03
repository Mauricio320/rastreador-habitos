-- CreateTable
CREATE TABLE "reto" (
    "id" TEXT NOT NULL,
    "nombre" TEXT NOT NULL,
    "descripcion" TEXT,
    "meta" INTEGER,
    "orden" INTEGER NOT NULL DEFAULT 0,
    "fechaInicio" DATE NOT NULL,
    "fechaFin" DATE NOT NULL,
    "creadoEn" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "userId" TEXT NOT NULL,

    CONSTRAINT "reto_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "registro_reto" (
    "id" TEXT NOT NULL,
    "fecha" DATE NOT NULL,
    "estado" "estado_registro" NOT NULL,
    "retoId" TEXT NOT NULL,

    CONSTRAINT "registro_reto_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "actualizacion_reto" (
    "id" TEXT NOT NULL,
    "contenido" TEXT NOT NULL,
    "anio" INTEGER NOT NULL,
    "mes" INTEGER NOT NULL,
    "creadoEn" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "retoId" TEXT NOT NULL,

    CONSTRAINT "actualizacion_reto_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "reto_userId_orden_idx" ON "reto"("userId", "orden");

-- CreateIndex
CREATE UNIQUE INDEX "registro_reto_retoId_fecha_key" ON "registro_reto"("retoId", "fecha");

-- CreateIndex
CREATE UNIQUE INDEX "actualizacion_reto_retoId_anio_mes_key" ON "actualizacion_reto"("retoId", "anio", "mes");

-- AddForeignKey
ALTER TABLE "reto" ADD CONSTRAINT "reto_userId_fkey" FOREIGN KEY ("userId") REFERENCES "user"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "registro_reto" ADD CONSTRAINT "registro_reto_retoId_fkey" FOREIGN KEY ("retoId") REFERENCES "reto"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "actualizacion_reto" ADD CONSTRAINT "actualizacion_reto_retoId_fkey" FOREIGN KEY ("retoId") REFERENCES "reto"("id") ON DELETE CASCADE ON UPDATE CASCADE;
