import { Module } from '@nestjs/common';
import { HaoAgentConfigModule } from '../config/hao-agent-config.module.js';
import { AgentsController } from './agents.controller.js';
import { AgentsService } from './agents.service.js';

@Module({
  imports: [HaoAgentConfigModule],
  controllers: [AgentsController],
  providers: [AgentsService],
})
export class AgentsModule {}
