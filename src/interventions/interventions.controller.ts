import { Body, Controller, Post, Request, UseGuards } from '@nestjs/common';
import { Roles } from '../auth/decorators/roles.decorator';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Role } from '../users/user.entity';
import { CreateInterventionDto } from './dto/create-intervention.dto';
import { InterventionsService } from './interventions.service';

@UseGuards(JwtAuthGuard, RolesGuard)
@Controller('interventions')
export class InterventionsController {
  constructor(private readonly interventionsService: InterventionsService) {}

  @Roles(Role.TECH)
  @Post()
  create(
    @Body() createInterventionDto: CreateInterventionDto,
    @Request() req: { user: { id: number } },
  ) {
    return this.interventionsService.create(createInterventionDto, req.user.id);
  }
}
