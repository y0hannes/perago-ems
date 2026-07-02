import { MigrationInterface, QueryRunner } from "typeorm";

export class AddStatus1782978910507 implements MigrationInterface {
    name = 'AddStatus1782978910507'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "positions" RENAME COLUMN "updatedAt" TO "status"`);
        await queryRunner.query(`ALTER TABLE "positions" DROP COLUMN "status"`);
        await queryRunner.query(`ALTER TABLE "positions" ADD "status" character varying`);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "positions" DROP COLUMN "status"`);
        await queryRunner.query(`ALTER TABLE "positions" ADD "status" TIMESTAMP NOT NULL DEFAULT now()`);
        await queryRunner.query(`ALTER TABLE "positions" RENAME COLUMN "status" TO "updatedAt"`);
    }

}
