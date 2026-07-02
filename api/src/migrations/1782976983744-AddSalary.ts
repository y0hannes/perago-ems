import { MigrationInterface, QueryRunner } from "typeorm";

export class AddSalary1782976983744 implements MigrationInterface {
    name = 'AddSalary1782976983744'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "user" ADD "salary" character varying`);
        await queryRunner.query(`ALTER TABLE "positions" ADD "salary" character varying`);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "positions" DROP COLUMN "salary"`);
        await queryRunner.query(`ALTER TABLE "user" DROP COLUMN "salary"`);
    }

}
