-- CreateTable
CREATE TABLE "meta_ahorro" (
    "id" TEXT NOT NULL,
    "nombre" TEXT NOT NULL,
    "descripcion" TEXT,
    "montoMeta" INTEGER NOT NULL,
    "orden" INTEGER NOT NULL DEFAULT 0,
    "activo" BOOLEAN NOT NULL DEFAULT true,
    "fechaObjetivo" DATE,
    "creadoEn" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "userId" TEXT NOT NULL,

    CONSTRAINT "meta_ahorro_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "aporte_ahorro" (
    "id" TEXT NOT NULL,
    "fecha" DATE NOT NULL,
    "monto" INTEGER NOT NULL,
    "nota" TEXT,
    "creadoEn" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "metaAhorroId" TEXT NOT NULL,

    CONSTRAINT "aporte_ahorro_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "meta_ahorro_userId_activo_orden_idx" ON "meta_ahorro"("userId", "activo", "orden");

-- CreateIndex
CREATE INDEX "aporte_ahorro_metaAhorroId_fecha_idx" ON "aporte_ahorro"("metaAhorroId", "fecha");

-- AddForeignKey
ALTER TABLE "meta_ahorro" ADD CONSTRAINT "meta_ahorro_userId_fkey" FOREIGN KEY ("userId") REFERENCES "user"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "aporte_ahorro" ADD CONSTRAINT "aporte_ahorro_metaAhorroId_fkey" FOREIGN KEY ("metaAhorroId") REFERENCES "meta_ahorro"("id") ON DELETE CASCADE ON UPDATE CASCADE;
