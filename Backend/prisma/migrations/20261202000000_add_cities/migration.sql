-- CreateTable
CREATE TABLE "City" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "isActive" BOOLEAN NOT NULL DEFAULT true,
    "sortOrder" INTEGER NOT NULL DEFAULT 0,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "City_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "City_name_key" ON "City"("name");

-- Seed default cities
INSERT INTO "City" ("id", "name", "sortOrder") VALUES
    (gen_random_uuid()::text, 'Lahore', 1),
    (gen_random_uuid()::text, 'Islamabad', 2),
    (gen_random_uuid()::text, 'Karachi', 3),
    (gen_random_uuid()::text, 'Rawalpindi', 4),
    (gen_random_uuid()::text, 'Gujranwala', 5),
    (gen_random_uuid()::text, 'Faisalabad', 6),
    (gen_random_uuid()::text, 'Multan', 7),
    (gen_random_uuid()::text, 'Peshawar', 8),
    (gen_random_uuid()::text, 'Sialkot', 9),
    (gen_random_uuid()::text, 'Quetta', 10);
