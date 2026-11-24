-- AlterTable
ALTER TABLE "EventConfig" ADD COLUMN     "adultsOnlyText" TEXT NOT NULL DEFAULT '',
ADD COLUMN     "bankAccountInfo" TEXT NOT NULL DEFAULT '',
ADD COLUMN     "formalInviteText" TEXT NOT NULL DEFAULT 'Fruto del amor y con la ilusión de comenzar una nueva vida juntos, nos permitimos invitarle a acompañarnos a celebrar nuestro matrimonio.',
ADD COLUMN     "giftTableUrl" TEXT NOT NULL DEFAULT '',
ADD COLUMN     "godparentsText" TEXT NOT NULL DEFAULT '',
ADD COLUMN     "sharedAlbumUrl" TEXT NOT NULL DEFAULT '';
