import time
import logging
from fastapi import Request
from starlette.middleware.base import BaseHTTPMiddleware                             

logging.basicConfig(
    filename="transactions.log",
    level=logging.INFO,
    format="%(asctime)s - %(levelname)s - %(message)s"
)
class TransactionMiddleware(BaseHTTPMiddleware):
    async def dispatch(self, request: Request, call_next):
        start_time = time.time()  
        response = await call_next(request)
        process_time = time.time() - start_time
        
        if "/transaction" in request.url.path:
            status_code = response.status_code
            method = request.method
            path = request.url.path
            
            log_msg = f"[{method}] {path} - Status: {status_code} - Time: {process_time:.4f}s"
            logging.info(log_msg)
            print(f"DEBUG LOG: {log_msg}")

        return response