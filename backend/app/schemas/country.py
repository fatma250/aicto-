from pydantic import BaseModel
from typing import Optional

class CountryBase(BaseModel):
    name: str
    latitude: Optional[float] = None
    longitude: Optional[float] = None
    region: Optional[str] = None
    flag_url: Optional[str] = None

class CountryCreate(CountryBase):
    pass

class CountryUpdate(BaseModel):
    name: Optional[str] = None
    latitude: Optional[float] = None
    longitude: Optional[float] = None
    region: Optional[str] = None
    flag_url: Optional[str] = None

class CountryResponse(CountryBase):
    id: int

    class Config:
        from_attributes = True