import { Controller, Get, Req, UseGuards } from '@nestjs/common';
import { ReportsService } from './reports.service.js';
import { AuthGuard } from '../auth/auth.guard.js';

@Controller('reports')
@UseGuards(AuthGuard)
export class ReportsController {
  constructor(private reportsService: ReportsService) {}

  @Get('dashboard')
  getDashboard(@Req() req: any) {
    return this.reportsService.getDashboard(req.user.role, req.user.id);
  }
}

