import {
  ArgumentsHost,
  Catch,
  ExceptionFilter,
  HttpStatus,
} from '@nestjs/common';
import { Response } from 'express';
import { ObjectiveNotFoundException } from '../exceptions/objective-not-found.exception';

@Catch(ObjectiveNotFoundException)
export class ObjectiveNotFoundExceptionFilter implements ExceptionFilter {
  catch(exception: ObjectiveNotFoundException, host: ArgumentsHost) {
    const ctx = host.switchToHttp();
    const response = ctx.getResponse<Response>();
    const status = HttpStatus.NOT_FOUND;

    response.status(status).json({
      message: exception.message,
    });
  }
}
