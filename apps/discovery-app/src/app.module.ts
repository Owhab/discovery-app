import { Module } from '@nestjs/common';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { DiscoveryModule } from './discovery/discovery.module';
import { GatewayController } from './gateway/gateway.controller';

@Module({
  imports: [DiscoveryModule],
  controllers: [AppController, GatewayController],
  providers: [AppService],
})
export class AppModule {}
