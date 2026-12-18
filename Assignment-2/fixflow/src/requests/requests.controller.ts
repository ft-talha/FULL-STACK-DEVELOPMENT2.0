import {
  Controller,
  Get,
  Post,
  Patch,
  Body,
  Param,
  ParseIntPipe,
  Req,
  UseGuards,
  Query,
} from '@nestjs/common';
import { RequestsService } from './requests.service.js';
import { AuthGuard } from '../auth/auth.guard.js';
import { RolesGuard } from '../auth/roles.guard.js';
import { Roles } from '../auth/roles.decorator.js';
import { CreateRequestDto } from './dto/create-request.dto.js';
import { UpdateRequestDto } from './dto/update-request.dto.js';
import { AssignRequestDto } from './dto/assign-request.dto.js';
import { ResolveRequestDto } from './dto/resolve-request.dto.js';
import { ReopenRequestDto } from './dto/reopen-request.dto.js';
import { QueryRequestsDto } from './dto/query-requests.dto.js';

@Controller('requests')
@UseGuards(AuthGuard, RolesGuard)
export class RequestsController {
  constructor(private requestsService: RequestsService) { }

  @Post()
  @Roles('REQUESTER')
  create(@Body() dto: CreateRequestDto, @Req() req: any) {
    return this.requestsService.create(dto, req.user);
  }

  @Get()
  @Roles('DISPATCHER')
  getAll(@Query() query: QueryRequestsDto) {
    return this.requestsService.getAll(query);
  }

  @Get('my')
  @Roles('REQUESTER', 'TECHNICIAN')
  getMine(@Req() req: any) {
    return this.requestsService.getMine(req.user);
  }

  @Patch(':id')
  @Roles('REQUESTER')
  update(
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: UpdateRequestDto,
    @Req() req: any,
  ) {
    return this.requestsService.update(id, dto, req.user);
  }

  @Patch(':id/cancel')
  @Roles('REQUESTER')
  cancel(@Param('id', ParseIntPipe) id: number, @Req() req: any) {
    return this.requestsService.cancel(id, req.user);
  }

  @Patch(':id/assign')
  @Roles('DISPATCHER')
  assign(
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: AssignRequestDto,
    @Req() req: any,
  ) {
    return this.requestsService.assign(id, dto.technicianId, req.user);
  }

  @Patch(':id/start')
  @Roles('TECHNICIAN')
  start(@Param('id', ParseIntPipe) id: number, @Req() req: any) {
    return this.requestsService.start(id, req.user);
  }

  @Patch(':id/resolve')
  @Roles('TECHNICIAN')
  resolve(
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: ResolveRequestDto,
    @Req() req: any,
  ) {
    return this.requestsService.resolve(id, dto.resolutionNote, req.user);
  }

  @Patch(':id/close')
  @Roles('REQUESTER')
  close(@Param('id', ParseIntPipe) id: number, @Req() req: any) {
    return this.requestsService.close(id, req.user);
  }

  @Patch(':id/reopen')
  @Roles('REQUESTER')
  reopen(
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: ReopenRequestDto,
    @Req() req: any,
  ) {
    return this.requestsService.reopen(id, dto.reason, req.user);
  }
}
