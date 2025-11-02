"""Logging configuration using Loguru"""
import sys
from loguru import logger
from app.config import settings


def setup_logger():
    """Configure application logger"""
    # Remove default handler
    logger.remove()

    # Add console handler with custom format
    logger.add(
        sys.stdout,
        colorize=True,
        format="<green>{time:YYYY-MM-DD HH:mm:ss}</green> | <level>{level: <8}</level> | <cyan>{name}</cyan>:<cyan>{function}</cyan>:<cyan>{line}</cyan> - <level>{message}</level>",
        level="DEBUG" if settings.debug else "INFO"
    )

    # Add file handler for errors
    logger.add(
        "logs/error.log",
        rotation="10 MB",
        retention="1 week",
        level="ERROR",
        format="{time:YYYY-MM-DD HH:mm:ss} | {level: <8} | {name}:{function}:{line} - {message}"
    )

    # Add file handler for all logs
    logger.add(
        "logs/app.log",
        rotation="10 MB",
        retention="1 week",
        level="DEBUG" if settings.debug else "INFO",
        format="{time:YYYY-MM-DD HH:mm:ss} | {level: <8} | {name}:{function}:{line} - {message}"
    )

    return logger


# Create logger instance
app_logger = setup_logger()
