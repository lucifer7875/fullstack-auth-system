import { MigrationInterface, QueryRunner } from 'typeorm';

const TABLES = ['password_reset_tokens', 'email_verification_tokens'] as const;

export class CreateOneTimeTokens1764300000000 implements MigrationInterface {
  name = 'CreateOneTimeTokens1764300000000';

  async up(queryRunner: QueryRunner): Promise<void> {
    for (const table of TABLES) {
      await queryRunner.query(`
        CREATE TABLE "${table}" (
          "id" uuid NOT NULL DEFAULT gen_random_uuid(),
          "user_id" uuid NOT NULL,
          "token_hash" character(64) NOT NULL,
          "expires_at" TIMESTAMP WITH TIME ZONE NOT NULL,
          "used_at" TIMESTAMP WITH TIME ZONE,
          "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
          "updated_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
          CONSTRAINT "UQ_${table}_token_hash" UNIQUE ("token_hash"),
          CONSTRAINT "PK_${table}" PRIMARY KEY ("id"),
          CONSTRAINT "FK_${table}_user_id" FOREIGN KEY ("user_id")
            REFERENCES "users" ("id") ON DELETE CASCADE ON UPDATE NO ACTION
        )
      `);
      await queryRunner.query(`CREATE INDEX "IDX_${table}_user_id" ON "${table}" ("user_id")`);
    }
  }

  async down(queryRunner: QueryRunner): Promise<void> {
    for (const table of TABLES) {
      await queryRunner.query(`DROP INDEX "IDX_${table}_user_id"`);
      await queryRunner.query(`DROP TABLE "${table}"`);
    }
  }
}
