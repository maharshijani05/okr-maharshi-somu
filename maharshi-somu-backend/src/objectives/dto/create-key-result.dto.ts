import { IsNotEmpty, IsNumber, IsOptional, IsString } from 'class-validator';

export class CreateKeyResultDto {
  @IsString()
  @IsNotEmpty()
  description: string;

  @IsNumber()
  @IsOptional()
  progress?: number;
}
