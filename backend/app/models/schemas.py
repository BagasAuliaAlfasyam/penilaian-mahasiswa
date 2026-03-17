from pydantic import BaseModel
from typing import Dict, Any

class PenilaianPayload(BaseModel):
    data: Dict[str, Any]