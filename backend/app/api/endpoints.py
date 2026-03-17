from fastapi import APIRouter
from app.core.logger import logger
from typing import Dict, Any

router = APIRouter()


@router.get("/")
def root():
    logger.info("Akses API root: GET /")
    return {"status": "ok", "message": "API root"}

@router.post("/submit")
async def submit_penilaian(payload: Dict[str, Any]):
    try:
        logger.info("Menerima request submission penilaian baru")
        logger.info(f"Data payload: {payload}")
        
        return {
            "status": "success", 
            "message": "Data penilaian berhasil diterima dan di-log"
        }
    except Exception as e:
        logger.error(f"Gagal memproses data: {str(e)}")
        return {"status": "error", "message": "Terjadi kesalahan server"}

@router.get("/health")
def health_check():
    logger.info("Akses diterima: User membuka Halaman Utama Frontend (UI)")
    return {"status": "ok"}


@router.get("/frontend-visit")
def frontend_visit(path: str = "/"):
    logger.info(f"Akses frontend terdeteksi: {path}")
    return {"status": "ok", "path": path}