-- AlterTable: Add missing columns to User
ALTER TABLE "User" ADD COLUMN "loginAttempts" INTEGER NOT NULL DEFAULT 0,
ADD COLUMN "lockUntil" TIMESTAMP(3),
ADD COLUMN "refreshToken" TEXT;

-- AlterTable: Add readAt to Message
ALTER TABLE "Message" ADD COLUMN "readAt" TIMESTAMP(3);

-- CreateIndex for refreshToken unique constraint
CREATE UNIQUE INDEX "User_refreshToken_key" ON "User"("refreshToken");
