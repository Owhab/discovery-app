import {
  All,
  Controller,
  HttpStatus,
  Next,
  Param,
  Req,
  Res,
} from '@nestjs/common';
import { DiscoveryService } from '../discovery/discovery.service';
import type { NextFunction, Request, Response, RequestHandler } from 'express';
import { createProxyMiddleware } from 'http-proxy-middleware';

@Controller('gateway')
export class GatewayController {
  constructor(
    // Inject DiscoveryService
    private readonly discoveryService: DiscoveryService,
  ) {}

  @All(':port/*')
  handleRequest(
    @Req() req: Request,
    @Res() res: Response,
    @Next() next: NextFunction,
    @Param('port') portParam: string,
  ): void {
    const port = parseInt(portParam, 10);
    // eslint-disable-next-line @typescript-eslint/no-unsafe-assignment
    const service = this.discoveryService.getDiscoveredServices(port);

    if (!service) {
      res.status(HttpStatus.NOT_FOUND).send('Service not found');
      return;
    }

    try {
      // create a proxy middleware for the target service
      // eslint-disable-next-line @typescript-eslint/no-unsafe-call
      const proxy: RequestHandler = createProxyMiddleware({
        target: `http://localhost:${port}`,
        changeOrigin: true,
        pathRewrite: (path: string) => path.replace(`/gateway/${port}`, ''),
      }) as RequestHandler;
      proxy(req, res, next);
    } catch (error) {
      res.status(HttpStatus.INTERNAL_SERVER_ERROR).json({
        message: 'Error proxying request',
        error: (error as Error).message,
      });
    }
  }
}
