from fastapi import APIRouter, Depends, HTTPException, status
from pydantic import BaseModel, Field
from typing import List, Optional
from app.auth import AuthenticatedUser, get_current_user
from app.genomics.anomaly_model import SUPPORTED_MODELS, run_model_comparison
from app.genomics.features import extract_window_features
from app.genomics.parser import GenomicParser
from app.services.job_manager import job_manager
from app.storage.local_storage import storage

router = APIRouter(prefix="", tags=["AI Lab & Compute"])


class ModelCompareRequest(BaseModel):
    datasetId: Optional[str] = None
    sequence: Optional[str] = None
    models: List[str] = Field(default_factory=lambda: ["isolation_forest", "lof", "one_class_svm", "dbscan", "ensemble"])
    windowSize: int = Field(default=250, ge=50, le=10000)
    windowStep: int = Field(default=125, ge=25, le=5000)
    contaminationRate: float = Field(default=0.05, gt=0.0, le=0.5)
    randomSeed: int = Field(default=42, ge=0, le=999999)


@router.post("/lab/compare-models")
def compare_models(
    payload: ModelCompareRequest,
    current_user: AuthenticatedUser = Depends(get_current_user),
):
    features = []
    dataset_name = "Inline Sequence"

    if payload.datasetId:
        ds = storage.get_dataset(dataset_id=payload.datasetId, user_id=current_user.user_id)
        if not ds:
            raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Dataset not found or access denied.")
        dataset_name = ds["name"]
        with open(ds["storage_path"], "r", encoding="utf-8", errors="replace") as f:
            content_str = f.read()
        records = GenomicParser.parse_fasta(content_str) if ds["format"] == "fasta" else GenomicParser.parse_csv(content_str)
        for rec in records[:50]:
            features.extend(
                extract_window_features(
                    seq_id=rec["sequence_id"],
                    sequence=rec["sequence"],
                    window_size=payload.windowSize,
                    window_stride=payload.windowStep,
                    kmer_size=4,
                    max_windows=500,
                )
            )
    elif payload.sequence:
        clean_seq = "".join(ch for ch in payload.sequence.upper() if ch in "ATGCN")
        if len(clean_seq) < 100:
            raise HTTPException(status_code=400, detail="Sequence must contain at least 100 valid bases.")
        features = extract_window_features(
            seq_id="LAB_SEQ_01",
            sequence=clean_seq,
            window_size=min(payload.windowSize, len(clean_seq)),
            window_stride=min(payload.windowStep, max(25, len(clean_seq) // 4)),
            kmer_size=4,
            max_windows=500,
        )
    else:
        raise HTTPException(status_code=400, detail="Provide either datasetId or sequence.")

    if not features:
        raise HTTPException(status_code=400, detail="No sliding windows could be extracted.")

    valid_models = [m for m in payload.models if m in SUPPORTED_MODELS]
    if not valid_models:
        valid_models = ["isolation_forest"]

    results = run_model_comparison(
        features=features,
        dataset_name=dataset_name,
        model_types=valid_models,
        contamination=payload.contaminationRate,
        random_state=payload.randomSeed,
    )
    return {
        "dataset_name": dataset_name,
        "windows_analyzed": len(features),
        "results": results,
    }


@router.get("/jobs")
def list_compute_jobs(current_user: AuthenticatedUser = Depends(get_current_user)):
    return {"jobs": job_manager.list_jobs(current_user.user_id)}


@router.post("/jobs/{job_id}/cancel")
def cancel_compute_job(job_id: str, current_user: AuthenticatedUser = Depends(get_current_user)):
    job = job_manager.cancel_job(job_id, current_user.user_id)
    if not job:
        raise HTTPException(status_code=404, detail="Job not found or access denied.")
    return {"job": job}
