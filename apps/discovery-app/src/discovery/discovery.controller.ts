import { Controller, Get } from '@nestjs/common';
import { DiscoveryService, HttpService } from './discovery.service';

@Controller('discovery')
export class DiscoveryController {
  constructor(private readonly discoveryService: DiscoveryService) {}

  @Get('services')
  async getDiscoveredServices(): Promise<HttpService[]> {
    return this.discoveryService.identifyHttpServices();
  }
}
