from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from prometheus_fastapi_instrumentator import Instrumentator

from app.api.endpoints import router
from app.core.logger import logger

app = FastAPI(
    title="API Penilaian Mahasiswa - Assesment",
    description="Clean Architecture & Observability Ready",
    version="1.0.0"
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"], 
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(router)

# Instrumentator harus berjalan sebelum/saat intialization, bukan di dalam on_event saat app sudah started
instrumentator = Instrumentator().instrument(app)
instrumentator.expose(app)

@app.on_event("startup")
async def startup_event():
    logger.info("Memulai server FastAPI dan Prometheus API")
    pass # Instrumentasi sudah diatur di level instance


@app.middleware("http")
async def log_requests(request, call_next):
    logger.info(f"Incoming request: {request.method} {request.url.path}")
    response = await call_next(request)
    return response

