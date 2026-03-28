from fastapi import APIRouter, HTTPException

from app.schemas.game import GameResponse

router = APIRouter()

PLACEHOLDER_GAMES: list[dict] = [
    {
        "slug": "chromalink",
        "title": "ChromaLink",
        "description": "Connect colored nodes across the grid without crossing paths",
        "color": "#fbbf24",
        "status": "active",
        "difficulty": 6,
    },
    {
        "slug": "refractions",
        "title": "Refractions",
        "description": "Rotate mirrors to guide light beams to every target",
        "color": "#a78bfa",
        "status": "active",
        "difficulty": 6,
    },
    {
        "slug": "spectra",
        "title": "Spectra",
        "description": "Decode the hidden color sequence using logic and deduction",
        "color": "#6ee7b7",
        "status": "coming-soon",
        "difficulty": None,
    },
]


@router.get("/games", response_model=list[GameResponse])
async def list_games():
    return PLACEHOLDER_GAMES


@router.get("/games/{slug}", response_model=GameResponse)
async def get_game(slug: str):
    for game in PLACEHOLDER_GAMES:
        if game["slug"] == slug:
            return game
    raise HTTPException(status_code=404, detail="Game not found")
