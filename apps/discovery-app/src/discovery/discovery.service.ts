import { Injectable } from '@nestjs/common';
import axios from 'axios';
import * as net from 'net';

export interface HttpService {
  port: number;
  data: unknown;
  status: number;
}

@Injectable()
export class DiscoveryService {
  private readonly portRanges: number[] = Array.from(
    { length: 6001 },
    (_, i) => i + 3000,
  );

  private readonly discoveredServices: HttpService[] = [];
  async scanPorts(): Promise<number[]> {
    const openPorts: number[] = [];
    for (const port of this.portRanges) {
      if (await this.isPortOpen(port)) {
        openPorts.push(port);
      }
    }
    return openPorts;
  }

  private async isPortOpen(port: number): Promise<boolean> {
    return new Promise((resolve) => {
      const socket = new net.Socket();
      socket.setTimeout(200);
      socket.once('connect', () => {
        socket.destroy();
        resolve(true);
      });

      socket.once('timeout', () => {
        socket.destroy();
        resolve(false);
      });
      socket.once('error', () => {
        resolve(false);
      });

      socket.connect(port, '127.0.0.1');
    });
  }

  async identifyHttpServices(): Promise<HttpService[]> {
    const openPorts = await this.scanPorts();
    const httpServices: HttpService[] = [];
    for (const port of openPorts) {
      try {
        const response = await axios.get(`http://localhost:${port}`);
        const service: HttpService = {
          port,
          data: response.data as unknown,
          status: response.status,
        };
        httpServices.push(service);
        this.discoveredServices.push(service);
      } catch (error) {
        console.log(error);
      }
    }
    return httpServices;
  }

  getDiscoveredServices(port: number): HttpService | undefined {
    return this.discoveredServices.find((service) => service.port === port);
  }
}
