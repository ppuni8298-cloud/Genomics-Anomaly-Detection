import threading
import time
import uuid
from concurrent.futures import ThreadPoolExecutor
from typing import Any, Callable, Dict, List, Optional


class BackgroundJobManager:
    """
    Thread-safe background job orchestrator for Spark & ML genomic pipelines.
    Tracks real execution state, progress, logs, and supports cancellation.
    """

    def __init__(self, max_workers: int = 4):
        self._executor = ThreadPoolExecutor(max_workers=max_workers)
        self._lock = threading.Lock()
        self._jobs: Dict[str, Dict[str, Any]] = {}

    def submit_job(
        self,
        user_id: str,
        job_type: str,
        title: str,
        fn: Callable[..., Any],
        *args: Any,
        **kwargs: Any,
    ) -> Dict[str, Any]:
        job_id = f"job-{uuid.uuid4().hex[:8]}"
        record = {
            "id": job_id,
            "user_id": user_id,
            "job_type": job_type,
            "title": title,
            "status": "queued",
            "progress": 0,
            "logs": [f"[{time.strftime('%H:%M:%S')}] Job {job_id} queued ({job_type})."],
            "created_at": time.time(),
            "started_at": None,
            "completed_at": None,
            "duration_ms": None,
            "error": None,
            "cancelled": False,
        }
        with self._lock:
            self._jobs[job_id] = record

        def _runner():
            with self._lock:
                if self._jobs[job_id]["cancelled"]:
                    self._jobs[job_id]["status"] = "cancelled"
                    return
                self._jobs[job_id]["status"] = "running"
                self._jobs[job_id]["started_at"] = time.time()
                self._jobs[job_id]["progress"] = 15
                self._jobs[job_id]["logs"].append(f"[{time.strftime('%H:%M:%S')}] Worker started execution.")
            try:
                fn(*args, **kwargs)
                with self._lock:
                    now = time.time()
                    self._jobs[job_id]["status"] = "completed"
                    self._jobs[job_id]["progress"] = 100
                    self._jobs[job_id]["completed_at"] = now
                    self._jobs[job_id]["duration_ms"] = round((now - self._jobs[job_id]["started_at"]) * 1000, 1)
                    self._jobs[job_id]["logs"].append(f"[{time.strftime('%H:%M:%S')}] Job completed successfully.")
            except Exception as exc:
                with self._lock:
                    now = time.time()
                    self._jobs[job_id]["status"] = "failed"
                    self._jobs[job_id]["completed_at"] = now
                    self._jobs[job_id]["error"] = str(exc)
                    self._jobs[job_id]["logs"].append(f"[{time.strftime('%H:%M:%S')}] Error: {exc}")

        self._executor.submit(_runner)
        return self.get_job(job_id, user_id) or record

    def list_jobs(self, user_id: str) -> List[Dict[str, Any]]:
        with self._lock:
            items = [dict(j) for j in self._jobs.values() if j["user_id"] == user_id]
        items.sort(key=lambda x: x["created_at"], reverse=True)
        return items

    def get_job(self, job_id: str, user_id: str) -> Optional[Dict[str, Any]]:
        with self._lock:
            j = self._jobs.get(job_id)
            if not j or j["user_id"] != user_id:
                return None
            return dict(j)

    def cancel_job(self, job_id: str, user_id: str) -> Optional[Dict[str, Any]]:
        with self._lock:
            j = self._jobs.get(job_id)
            if not j or j["user_id"] != user_id:
                return None
            j["cancelled"] = True
            if j["status"] == "queued":
                j["status"] = "cancelled"
            j["logs"].append(f"[{time.strftime('%H:%M:%S')}] Cancellation requested by user.")
            return dict(j)


job_manager = BackgroundJobManager()
