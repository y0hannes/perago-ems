import { MigrationInterface, QueryRunner } from "typeorm";

export class AddTestColumn1782898378617 implements MigrationInterface {
    name = 'AddTestColumn1782898378617'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "user" ADD "testColumn" character varying`);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "user" DROP COLUMN "testColumn"`);
    }

}
