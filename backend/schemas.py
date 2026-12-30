from pydantic import BaseModel, ConfigDict, Field, field_validator
from typing import Literal, Optional

def limpar_prioridade(valor):
    if isinstance(valor, str):
        texto = valor.strip().lower().replace("é", "e")
        mapa = {
            "baixo": "baixa",
            "baixa": "baixa",
            "medio": "media",
            "media": "media",
            "alto": "alta",
            "alta": "alta",
        }
        return mapa.get(texto, texto)
    return valor

def limpar_status(valor):
    if isinstance(valor, str):
        texto = valor.strip().lower().replace(" ", "_").replace("í", "i")
        mapa = {
            "aberto": "aberto",
            "aberta": "aberto",
            "em_andamento": "em_andamento",
            "concluido": "concluido",
            "concluida": "concluido",
        }
        return mapa.get(texto, texto)
    return valor

class ChamadoCreate(BaseModel):
    model_config = ConfigDict(str_strip_whitespace=True)

    titulo: str = Field(..., min_length=6, max_length=100)
    descricao: str = Field(..., min_length=10)
    solicitante: str = Field(..., min_length=3, max_length=100)
    prioridade: Literal["baixa", "media", "alta"] = "baixa"

    @field_validator("prioridade", mode="before")
    @classmethod
    def normalizar_prioridade(cls, valor):
        return limpar_prioridade(valor)

class ChamadoUpdate(BaseModel):
    model_config = ConfigDict(str_strip_whitespace=True)

    titulo: Optional[str] = Field(None, min_length=6, max_length=100)
    descricao: Optional[str] = Field(None, min_length=10)
    solicitante: Optional[str] = Field(None, min_length=3, max_length=100)
    prioridade: Optional[Literal["baixa", "media", "alta"]] = None
    status: Optional[Literal["aberto", "em_andamento", "concluido"]] = None

    @field_validator("prioridade", mode="before")
    @classmethod
    def normalizar_prioridade(cls, valor):
        return limpar_prioridade(valor)

    @field_validator("status", mode="before")
    @classmethod
    def normalizar_status(cls, valor):
        return limpar_status(valor)
