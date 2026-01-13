const winston = require('winston');
require('winston-daily-rotate-file');
const path = require('path');

const logDirectory = path.join(__dirname, '../logs');

// Define format
const logFormat = winston.format.combine(
    winston.format.timestamp({
        format: 'YYYY-MM-DD HH:mm:ss'
    }),
    winston.format.errors({ stack: true }),
    winston.format.splat(),
    winston.format.json()
);

// Define transport: Monthly rotation, keep 3 months
const fileTransport = new winston.transports.DailyRotateFile({
    filename: path.join(logDirectory, 'system-%DATE%.log'),
    datePattern: 'YYYY-MM', // Rotate monthly
    zippedArchive: true, // Compress rotated logs
    maxSize: '20m', // Rotate if file exceeds 20MB (safety)
    maxFiles: '3', // Keep 3 rotated files (3 months)
});

const logger = winston.createLogger({
    level: 'info',
    format: logFormat,
    transports: [
        fileTransport,
        // Also log to console during development
        new winston.transports.Console({
            format: winston.format.combine(
                winston.format.colorize(),
                winston.format.simple()
            )
        })
    ]
});

module.exports = logger;
