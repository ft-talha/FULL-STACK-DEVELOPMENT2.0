import { Module } from '@nestjs/common';
import { FIXFLOW_STORE } from './storage.constants.js';
import { storageProvider } from './storage.provider.js';

@Module({
  providers: [storageProvider],
  exports: [FIXFLOW_STORE],
})
export class StorageModule {}