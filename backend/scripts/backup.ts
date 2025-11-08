import mongoose from 'mongoose';
import { exec } from 'child_process';
import { promisify } from 'util';
import { env } from '../src/config/env';
import logger from '../src/utils/logger';

const execAsync = promisify(exec);

async function backupDatabase() {
  try {
    const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
    const backupFileName = `alumni-backup-${timestamp}.gz`;
    const backupPath = `./backups/${backupFileName}`;

    // Create backups directory if it doesn't exist
    await execAsync('mkdir -p backups');

    // Create backup
    const command = `mongodump --uri="${env.mongoUri}" --archive="${backupPath}" --gzip`;
    await execAsync(command);

    logger.info(`Database backup created: ${backupPath}`);
  } catch (error) {
    logger.error(`Backup failed: ${error}`);
    process.exit(1);
  }
}

backupDatabase();

