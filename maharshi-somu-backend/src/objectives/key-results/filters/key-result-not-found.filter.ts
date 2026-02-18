import {
  ArgumentsHost,
  Catch,
  ExceptionFilter,
  HttpStatus,
} from '@nestjs/common';
import { Response } from 'express';
import { KeyResultNotFoundException } from '../exceptions/key-result-not-found.exception';

@Catch(KeyResultNotFoundException)
export class KeyResultNotFoundExceptionFilter implements ExceptionFilter {
  catch(exception: KeyResultNotFoundException, host: ArgumentsHost) {
    const ctx = host.switchToHttp();
    const response = ctx.getResponse<Response>();
    const status = HttpStatus.NOT_FOUND;

    response.status(status).json({
      message: exception.message,
    });
  }
}
