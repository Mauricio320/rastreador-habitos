-- CreateEnum
CREATE TYPE "plan" AS ENUM ('FREE', 'PRO');

-- AlterTable
ALTER TABLE "user" ADD COLUMN     "plan" "plan" NOT NULL DEFAULT 'FREE';

-- CreateTable
CREATE TABLE "suscripcion" (
    "id" TEXT NOT NULL,
    "stripeCustomerId" TEXT NOT NULL,
    "stripeSubscriptionId" TEXT,
    "stripePriceId" TEXT,
    "estado" TEXT,
    "periodoActualFin" TIMESTAMP(3),
    "canceladaAlFinalizarPeriodo" BOOLEAN NOT NULL DEFAULT false,
    "actualizadoEn" TIMESTAMP(3) NOT NULL,
    "userId" TEXT NOT NULL,

    CONSTRAINT "suscripcion_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "suscripcion_stripeCustomerId_key" ON "suscripcion"("stripeCustomerId");

-- CreateIndex
CREATE UNIQUE INDEX "suscripcion_stripeSubscriptionId_key" ON "suscripcion"("stripeSubscriptionId");

-- CreateIndex
CREATE UNIQUE INDEX "suscripcion_userId_key" ON "suscripcion"("userId");

-- AddForeignKey
ALTER TABLE "suscripcion" ADD CONSTRAINT "suscripcion_userId_fkey" FOREIGN KEY ("userId") REFERENCES "user"("id") ON DELETE CASCADE ON UPDATE CASCADE;
