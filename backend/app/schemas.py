from datetime import datetime
from pydantic import BaseModel, ConfigDict, Field, field_validator

class ScoreIn(BaseModel):
    name: str = Field(min_length=1, max_length=20)
    points: int = Field(ge=0, le=5000)

    @field_validator("name")
    @classmethod
    def limpiar(cls, v):
        v = v.strip()
        if not v:
            raise ValueError("El nombre no puede estar vacío")
        return v

class ScoreOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)
    id: int
    name: str
    points: int
    created_at: datetime
    