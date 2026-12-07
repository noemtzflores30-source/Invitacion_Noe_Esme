-- AlterTable
ALTER TABLE "EventConfig" ADD COLUMN     "backgroundMusicUrl" TEXT NOT NULL DEFAULT '',
ADD COLUMN     "useV1Design" BOOLEAN NOT NULL DEFAULT false;

-- AlterTable
ALTER TABLE "InvitedPerson" ADD COLUMN     "isPlusOne" BOOLEAN NOT NULL DEFAULT false;
