-- AlterTable
ALTER TABLE "EventConfig" ADD COLUMN     "galleryImagesV2" TEXT NOT NULL DEFAULT '[]',
ADD COLUMN     "venuePhotoUrl" TEXT NOT NULL DEFAULT '';
