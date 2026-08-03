-- CreateTable
CREATE TABLE "rutina" (
    "id" TEXT NOT NULL,
    "nombre" TEXT NOT NULL,
    "descripcion" TEXT,
    "orden" INTEGER NOT NULL DEFAULT 0,
    "activo" BOOLEAN NOT NULL DEFAULT true,
    "creadoEn" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "userId" TEXT NOT NULL,

    CONSTRAINT "rutina_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "ejercicio_rutina" (
    "id" TEXT NOT NULL,
    "nombre" TEXT NOT NULL,
    "seriesObjetivo" INTEGER NOT NULL,
    "repeticionesObjetivo" INTEGER NOT NULL,
    "pesoObjetivo" DOUBLE PRECISION,
    "orden" INTEGER NOT NULL DEFAULT 0,
    "rutinaId" TEXT NOT NULL,

    CONSTRAINT "ejercicio_rutina_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "sesion_entrenamiento" (
    "id" TEXT NOT NULL,
    "fecha" DATE NOT NULL,
    "duracionMinutos" INTEGER,
    "notas" TEXT,
    "creadoEn" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "userId" TEXT NOT NULL,
    "rutinaId" TEXT,

    CONSTRAINT "sesion_entrenamiento_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "ejercicio_sesion" (
    "id" TEXT NOT NULL,
    "nombre" TEXT NOT NULL,
    "series" INTEGER NOT NULL,
    "repeticiones" INTEGER NOT NULL,
    "peso" DOUBLE PRECISION,
    "orden" INTEGER NOT NULL DEFAULT 0,
    "sesionId" TEXT NOT NULL,

    CONSTRAINT "ejercicio_sesion_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "rutina_userId_activo_orden_idx" ON "rutina"("userId", "activo", "orden");

-- CreateIndex
CREATE INDEX "ejercicio_rutina_rutinaId_orden_idx" ON "ejercicio_rutina"("rutinaId", "orden");

-- CreateIndex
CREATE INDEX "sesion_entrenamiento_userId_fecha_idx" ON "sesion_entrenamiento"("userId", "fecha");

-- CreateIndex
CREATE INDEX "ejercicio_sesion_sesionId_orden_idx" ON "ejercicio_sesion"("sesionId", "orden");

-- AddForeignKey
ALTER TABLE "rutina" ADD CONSTRAINT "rutina_userId_fkey" FOREIGN KEY ("userId") REFERENCES "user"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ejercicio_rutina" ADD CONSTRAINT "ejercicio_rutina_rutinaId_fkey" FOREIGN KEY ("rutinaId") REFERENCES "rutina"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "sesion_entrenamiento" ADD CONSTRAINT "sesion_entrenamiento_userId_fkey" FOREIGN KEY ("userId") REFERENCES "user"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "sesion_entrenamiento" ADD CONSTRAINT "sesion_entrenamiento_rutinaId_fkey" FOREIGN KEY ("rutinaId") REFERENCES "rutina"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ejercicio_sesion" ADD CONSTRAINT "ejercicio_sesion_sesionId_fkey" FOREIGN KEY ("sesionId") REFERENCES "sesion_entrenamiento"("id") ON DELETE CASCADE ON UPDATE CASCADE;
