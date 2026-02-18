import { PartialType } from '@nestjs/mapped-types';
import { CreateKeyResultDto } from '../../dto/create-key-result.dto';

export class UpdateKeyResultDto extends PartialType(CreateKeyResultDto) {}
