import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Patch,
  Post,
  Put,
} from '@nestjs/common';
import type { AgentConfig } from '../config/hao-agent-config.store.js';
import {
  parseCreateAgentDto,
  parseUpdateAgentDto,
} from './agent.dto.js';
import { AgentsService } from './agents.service.js';

@Controller('api/agents')
export class AgentsController {
  constructor(private readonly agentsService: AgentsService) {}

  @Get()
  findAll(): AgentConfig[] {
    return this.agentsService.findAll();
  }

  @Get(':id')
  findOne(@Param('id') id: string): AgentConfig {
    return this.agentsService.findOne(id);
  }

  @Post()
  create(@Body() body: unknown): AgentConfig {
    return this.agentsService.create(parseCreateAgentDto(body));
  }

  @Patch(':id')
  patch(@Param('id') id: string, @Body() body: unknown): AgentConfig {
    return this.agentsService.update(id, parseUpdateAgentDto(body));
  }

  @Put(':id')
  replace(@Param('id') id: string, @Body() body: unknown): AgentConfig {
    return this.agentsService.update(id, parseUpdateAgentDto(body));
  }

  @Delete(':id')
  remove(@Param('id') id: string): AgentConfig {
    return this.agentsService.remove(id);
  }
}
