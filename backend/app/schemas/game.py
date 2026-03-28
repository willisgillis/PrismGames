from pydantic import BaseModel


class GameResponse(BaseModel):
    slug: str
    title: str
    description: str
    color: str
    status: str
    difficulty: int | None = None
