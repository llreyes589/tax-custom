import { ArgumentsHost, ExceptionFilter } from '@nestjs/common';
export interface ErrorBody {
    error: {
        code: string;
        message: string;
        details?: unknown;
    };
}
export declare class AllExceptionsFilter implements ExceptionFilter {
    private readonly logger;
    catch(exception: unknown, host: ArgumentsHost): void;
}
