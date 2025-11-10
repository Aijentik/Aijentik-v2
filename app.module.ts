import { Module } from '@nestjs/common';
import { AgentModule } from './agent/agent.module';
import { IntegrationsModule } from './integrations/integrations.module';
import { IngestController } from './ingest/ingest.controller';

@Module({
  imports: [AgentModule, IntegrationsModule],
  controllers: [IngestController]
})
export class AppModule {}