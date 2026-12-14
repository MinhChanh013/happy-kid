-- CreateTable
CREATE TABLE "HomeWeekDay" (
    "id" TEXT NOT NULL,
    "weekStart" DATE NOT NULL,
    "dayDate" DATE NOT NULL,
    "weekday" INTEGER NOT NULL,
    "isOpen" BOOLEAN NOT NULL DEFAULT true,
    "hoursLabel" TEXT NOT NULL DEFAULT '',
    "note" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "HomeWeekDay_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "HomeWeekDay_weekStart_weekday_idx" ON "HomeWeekDay"("weekStart", "weekday");

-- CreateIndex
CREATE UNIQUE INDEX "HomeWeekDay_weekStart_dayDate_key" ON "HomeWeekDay"("weekStart", "dayDate");