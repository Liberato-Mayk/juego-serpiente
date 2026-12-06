from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from ..database import get_db
from ..models import Score
from ..schemas import ScoreIn, ScoreOut

router = APIRouter(prefix="/scores", tags=["scores"])

@router.get("", response_model=list[ScoreOut])
def top_scores(db: Session = Depends(get_db)):
    return db.query(Score).order_by(Score.points.desc(), Score.created_at).limit(10).all()

@router.post("", response_model=ScoreOut, status_code=201)
def guardar_score(data: ScoreIn, db : Session = Depends(get_db)):
    score = Score(name=data.name, points=data.points)
    db.add(score)
    db.commit()
    db.refresh(score)
    return score

