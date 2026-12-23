import { Module } from '@nestjs/common';
import { HaoAgentConfigStore } from './hao-agent-config.store.js';

@Module({
  providers: [HaoAgentConfigStore],
  exports: [HaoAgentConfigStore],
})
export class HaoAgentConfigModule {}
