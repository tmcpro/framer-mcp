export interface LogData {
    ts: string;
    user?: string;
    tool?: string;
    id?: string;
    queueDepth?: number;
    durationMs?: number;
    outcome?: string;
    message: string;
    [key: string]: any;
}

export function log(data: Partial<LogData> & { message: string }) {
    const logObject: LogData = {
        ts: new Date().toISOString(),
        ...data,
    };
    console.log(JSON.stringify(logObject));
}

export const logger = {
    info: (message: string, data: Partial<LogData> = {}) => log({ ...data, message, level: 'INFO' }),
    warn: (message: string, data: Partial<LogData> = {}) => log({ ...data, message, level: 'WARN' }),
    error: (message: string, data: Partial<LogData> = {}) => log({ ...data, message, level: 'ERROR' }),
    request: (data: Partial<LogData> & { message: string }) => log(data),
};
