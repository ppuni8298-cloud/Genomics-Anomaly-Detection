import time
import numpy as np
from typing import List, Dict, Any, Tuple
from sklearn.ensemble import IsolationForest
from sklearn.neighbors import LocalOutlierFactor
from sklearn.svm import OneClassSVM
from sklearn.cluster import DBSCAN
from sklearn.preprocessing import StandardScaler
from sklearn.decomposition import PCA

FEATURE_COLUMNS = [
    "prop_a", "prop_t", "prop_g", "prop_c",
    "gc_content", "at_content", "gc_skew",
    "max_run_a", "max_run_t", "max_run_g", "max_run_c",
    "kmer_aa", "kmer_ac", "kmer_ag", "kmer_at",
    "kmer_ca", "kmer_cc", "kmer_cg", "kmer_ct",
    "kmer_ga", "kmer_gc", "kmer_gg", "kmer_gt",
    "kmer_ta", "kmer_tc", "kmer_tg", "kmer_tt"
]

SUPPORTED_MODELS = ("isolation_forest", "lof", "one_class_svm", "dbscan", "ensemble")


def safe_mean(items: List[Any], key: str) -> float:
    vals = [it.get(key, 0.0) if isinstance(it, dict) else 0.0 for it in items]
    return float(np.mean(vals)) if vals else 0.0


def _normalize_scores(raw_scores: np.ndarray, invert: bool = True) -> np.ndarray:
    min_s = float(np.min(raw_scores))
    max_s = float(np.max(raw_scores))
    score_range = max(max_s - min_s, 1e-6)
    norm = (raw_scores - min_s) / score_range
    return 1.0 - norm if invert else norm


def _compute_pca_2d(X: np.ndarray) -> List[Tuple[float, float]]:
    if len(X) < 2:
        return [(0.0, 0.0) for _ in range(len(X))]
    try:
        X_scaled = StandardScaler().fit_transform(X)
        n_comp = min(2, X_scaled.shape[0], X_scaled.shape[1])
        coords = PCA(n_components=n_comp).fit_transform(X_scaled)
        if n_comp == 1:
            return [(round(float(c[0]), 3), 0.0) for c in coords]
        return [(round(float(c[0]), 3), round(float(c[1]), 3)) for c in coords]
    except Exception:
        return [(0.0, 0.0) for _ in range(len(X))]


class GenomicAnomalyModel:
    """
    Trains unsupervised outlier models on 27-dimensional genomic feature matrices.
    Supports Isolation Forest (default), Local Outlier Factor, One-Class SVM,
    DBSCAN clustering, and Ensemble scoring.
    """

    def __init__(
        self,
        contamination: float = 0.05,
        n_estimators: int = 100,
        random_state: int = 42,
        model_type: str = "isolation_forest"
    ):
        self.contamination = contamination
        self.n_estimators = n_estimators
        self.random_state = random_state
        self.model_type = model_type if model_type in SUPPORTED_MODELS else "isolation_forest"
        self.model = IsolationForest(
            contamination=contamination,
            n_estimators=n_estimators,
            random_state=random_state,
            n_jobs=-1
        )

    def _score_matrix(self, X: np.ndarray) -> Tuple[np.ndarray, np.ndarray]:
        """Returns (predictions [-1/1], normalized_scores [0..1])."""
        n_samples = len(X)
        scaler = StandardScaler()
        X_scaled = scaler.fit_transform(X)

        if self.model_type == "lof":
            n_neighbors = max(2, min(20, n_samples - 1))
            lof = LocalOutlierFactor(n_neighbors=n_neighbors, contamination=self.contamination)
            preds = lof.fit_predict(X_scaled)
            scores = _normalize_scores(lof.negative_outlier_factor_, invert=True)
            return preds, scores

        if self.model_type == "one_class_svm":
            svm = OneClassSVM(nu=min(max(self.contamination, 0.01), 0.5), kernel="rbf", gamma="scale")
            preds = svm.fit_predict(X_scaled)
            scores = _normalize_scores(svm.decision_function(X_scaled), invert=True)
            return preds, scores

        if self.model_type == "dbscan":
            min_samples = max(2, min(5, n_samples // 3))
            db = DBSCAN(eps=2.4, min_samples=min_samples)
            labels = db.fit_predict(X_scaled)
            preds = np.where(labels == -1, -1, 1)
            centroid = np.mean(X_scaled, axis=0)
            dists = np.linalg.norm(X_scaled - centroid, axis=1)
            scores = _normalize_scores(dists, invert=False)
            return preds, scores

        if self.model_type == "ensemble":
            self.model.fit(X)
            iso_scores = _normalize_scores(self.model.decision_function(X), invert=True)

            n_neighbors = max(2, min(20, n_samples - 1))
            lof = LocalOutlierFactor(n_neighbors=n_neighbors, contamination=self.contamination)
            lof.fit_predict(X_scaled)
            lof_scores = _normalize_scores(lof.negative_outlier_factor_, invert=True)

            svm = OneClassSVM(nu=min(max(self.contamination, 0.01), 0.5), kernel="rbf", gamma="scale")
            svm.fit(X_scaled)
            svm_scores = _normalize_scores(svm.decision_function(X_scaled), invert=True)

            combined = (iso_scores + lof_scores + svm_scores) / 3.0
            threshold = float(np.quantile(combined, 1.0 - self.contamination))
            preds = np.where(combined >= max(threshold, 0.65), -1, 1)
            return preds, combined

        # Default: Isolation Forest
        self.model.fit(X)
        preds = self.model.predict(X)
        scores = _normalize_scores(self.model.decision_function(X), invert=True)
        return preds, scores

    def fit_predict_analysis(
        self,
        features: List[Dict[str, Any]],
        dataset_name: str
    ) -> Tuple[List[Dict[str, Any]], List[Dict[str, Any]], Dict[str, Any], Dict[str, int]]:
        """
        Executes anomaly scoring across all windows, returning:
        1. List of flagged anomaly records
        2. Scored window profiles (with PCA coordinates and feature attributions)
        3. Feature comparison matrix (normal vs anomalous windows)
        4. Severity count breakdown {high, medium, low, normal}
        """
        if not features:
            return [], [], {}, {"high": 0, "medium": 0, "low": 0, "normal": 0}

        X = np.array(
            [[float(row.get(col, 0.0)) for col in FEATURE_COLUMNS] for row in features],
            dtype=np.float32
        )
        X = np.nan_to_num(X, nan=0.0, posinf=1.0, neginf=0.0)
        pca_coords = _compute_pca_2d(X)

        if len(X) < 5:
            anomalies = self._heuristic_fallback(features, dataset_name)
            scored_windows = []
            for idx, r in enumerate(features):
                is_anom = any(a["position"].startswith(str(r["window_start"])) for a in anomalies)
                scored_windows.append({
                    "sequence_id": r["sequence_id"],
                    "window_start": r["window_start"],
                    "window_end": r["window_end"],
                    "position_label": f"{r['window_start']:,} - {r['window_end']:,} bp",
                    "score": 0.78 if is_anom else 0.15,
                    "is_anomaly": is_anom,
                    "severity": "medium" if is_anom else "normal",
                    "gc_content": r["gc_content"],
                    "at_content": r["at_content"],
                    "gc_skew": r["gc_skew"],
                    "max_homopolymer": max(r["max_run_a"], r["max_run_t"], r["max_run_g"], r["max_run_c"]),
                    "prop_a": r["prop_a"],
                    "prop_t": r["prop_t"],
                    "prop_g": r["prop_g"],
                    "prop_c": r["prop_c"],
                    "pc1": pca_coords[idx][0],
                    "pc2": pca_coords[idx][1],
                })
            severity_counts = {
                "high": 0,
                "medium": len(anomalies),
                "low": 0,
                "normal": len(features) - len(anomalies)
            }
            normal_feats = [w for w in scored_windows if not w["is_anomaly"]]
            anom_feats = [w for w in scored_windows if w["is_anomaly"]]
            gc_mean = safe_mean(features, "gc_content")
            feature_comparison = {
                "normal": {
                    "avgGcContent": round(safe_mean(normal_feats, "gc_content") * 100, 1),
                    "avgAtContent": round(safe_mean(normal_feats, "at_content") * 100, 1),
                    "avgGcSkew": round(safe_mean(normal_feats, "gc_skew"), 3),
                    "avgMaxHomopolymer": round(safe_mean([{"v": r["max_homopolymer"]} for r in normal_feats], "v"), 1)
                },
                "anomalous": {
                    "avgGcContent": round(safe_mean(anom_feats, "gc_content") * 100, 1) if anom_feats else round(gc_mean * 100, 1),
                    "avgAtContent": round(safe_mean(anom_feats, "at_content") * 100, 1) if anom_feats else round((1 - gc_mean) * 100, 1),
                    "avgGcSkew": round(safe_mean(anom_feats, "gc_skew"), 3) if anom_feats else 0.0,
                    "avgMaxHomopolymer": round(safe_mean([{"v": r["max_homopolymer"]} for r in anom_feats], "v"), 1) if anom_feats else 0.0
                }
            }
            return anomalies, scored_windows, feature_comparison, severity_counts

        predictions, normalized_scores = self._score_matrix(X)
        gc_mean = float(np.mean([r["gc_content"] for r in features]))
        col_means = np.mean(X, axis=0)
        col_stds = np.maximum(np.std(X, axis=0), 1e-6)

        anomalies = []
        scored_windows = []
        severity_counts = {"high": 0, "medium": 0, "low": 0, "normal": 0}
        normal_feats = []
        anom_feats = []

        for idx, (pred, norm_score) in enumerate(zip(predictions, normalized_scores)):
            row = features[idx]
            score_val = round(float(norm_score), 3)
            is_flagged = bool(pred == -1 or norm_score >= 0.70)
            max_homopoly = max(row["max_run_a"], row["max_run_t"], row["max_run_g"], row["max_run_c"])

            # Compute top 3 deviating features via z-score for explainability
            z_scores = np.abs((X[idx] - col_means) / col_stds)
            top_indices = np.argsort(z_scores)[::-1][:3]
            top_features = [
                {"feature": FEATURE_COLUMNS[i], "zScore": round(float(z_scores[i]), 2)}
                for i in top_indices
            ]

            if is_flagged:
                if score_val >= 0.80:
                    severity = "high"
                    severity_counts["high"] += 1
                elif score_val >= 0.65:
                    severity = "medium"
                    severity_counts["medium"] += 1
                else:
                    severity = "low"
                    severity_counts["low"] += 1

                gc_diff = row["gc_content"] - gc_mean
                gc_diff_pct = round(gc_diff * 100, 1)

                if abs(gc_diff) > 0.15:
                    anomaly_type = "Extreme GC-Skew Outlier"
                    gc_dev = f"{'+' if gc_diff > 0 else ''}{gc_diff_pct}% vs mean"
                    description = f"Window shows significant atypical GC composition ({round(row['gc_content']*100, 1)}%), suggesting horizontal transfer or regional variation."
                elif max_homopoly >= 8:
                    anomaly_type = "Homopolymer Run Anomaly"
                    gc_dev = f"{'+' if gc_diff > 0 else ''}{gc_diff_pct}% vs mean"
                    description = f"Extended homopolymer repeat of {max_homopoly} bases identified."
                else:
                    anomaly_type = "K-mer Frequency Deviation"
                    gc_dev = f"{'+' if gc_diff > 0 else ''}{gc_diff_pct}% vs mean"
                    description = "Dinucleotide distribution deviates substantially from baseline genomic background."

                pos_str = f"{row['window_start']:,} - {row['window_end']:,} bp"

                anomalies.append({
                    "sequence_id": f"{row['sequence_id']}_LOC_{row['window_start']}",
                    "anomaly_type": anomaly_type,
                    "score": score_val,
                    "severity": severity,
                    "dataset_name": dataset_name,
                    "position": pos_str,
                    "gc_deviation": gc_dev,
                    "description": description,
                    "top_features": top_features,
                })
                anom_feats.append(row)
            else:
                severity = "normal"
                severity_counts["normal"] += 1
                normal_feats.append(row)

            scored_windows.append({
                "sequence_id": row["sequence_id"],
                "window_start": row["window_start"],
                "window_end": row["window_end"],
                "position_label": f"{row['window_start']:,} - {row['window_end']:,} bp",
                "score": score_val,
                "is_anomaly": is_flagged,
                "severity": severity,
                "gc_content": row["gc_content"],
                "at_content": row["at_content"],
                "gc_skew": row["gc_skew"],
                "max_homopolymer": max_homopoly,
                "prop_a": row["prop_a"],
                "prop_t": row["prop_t"],
                "prop_g": row["prop_g"],
                "prop_c": row["prop_c"],
                "pc1": pca_coords[idx][0],
                "pc2": pca_coords[idx][1],
            })

        anomalies.sort(key=lambda a: a["score"], reverse=True)

        feature_comparison = {
            "normal": {
                "avgGcContent": round(safe_mean(normal_feats, "gc_content") * 100, 1),
                "avgAtContent": round(safe_mean(normal_feats, "at_content") * 100, 1),
                "avgGcSkew": round(safe_mean(normal_feats, "gc_skew"), 3),
                "avgMaxHomopolymer": round(safe_mean([{"v": max(r["max_run_a"], r["max_run_t"], r["max_run_g"], r["max_run_c"])} for r in normal_feats], "v"), 1)
            },
            "anomalous": {
                "avgGcContent": round(safe_mean(anom_feats, "gc_content") * 100, 1) if anom_feats else round(gc_mean * 100, 1),
                "avgAtContent": round(safe_mean(anom_feats, "at_content") * 100, 1) if anom_feats else round((1 - gc_mean) * 100, 1),
                "avgGcSkew": round(safe_mean(anom_feats, "gc_skew"), 3) if anom_feats else 0.0,
                "avgMaxHomopolymer": round(safe_mean([{"v": max(r["max_run_a"], r["max_run_t"], r["max_run_g"], r["max_run_c"])} for r in anom_feats], "v"), 1) if anom_feats else 0.0
            }
        }

        return anomalies, scored_windows, feature_comparison, severity_counts

    def fit_predict_anomalies(
        self,
        features: List[Dict[str, Any]],
        dataset_name: str
    ) -> List[Dict[str, Any]]:
        anomalies, _, _, _ = self.fit_predict_analysis(features, dataset_name)
        return anomalies

    def _heuristic_fallback(self, features: List[Dict[str, Any]], dataset_name: str) -> List[Dict[str, Any]]:
        anomalies = []
        gc_vals = [r["gc_content"] for r in features]
        gc_mean = float(np.mean(gc_vals)) if gc_vals else 0.5

        for row in features:
            gc_diff = abs(row["gc_content"] - gc_mean)
            if gc_diff > 0.20:
                anomalies.append({
                    "sequence_id": f"{row['sequence_id']}_LOC_{row['window_start']}",
                    "anomaly_type": "GC-Skew Outlier",
                    "score": 0.78,
                    "severity": "medium",
                    "dataset_name": dataset_name,
                    "position": f"{row['window_start']} - {row['window_end']} bp",
                    "gc_deviation": f"{round(gc_diff*100, 1)}% dev",
                    "description": "Sequence window exhibits extreme deviation from baseline mean."
                })
        return anomalies


def run_model_comparison(
    features: List[Dict[str, Any]],
    dataset_name: str,
    model_types: List[str],
    contamination: float = 0.05,
    random_state: int = 42,
) -> List[Dict[str, Any]]:
    """
    Executes multiple real Scikit-learn models on the same genomic feature matrix
    and returns comparative evaluation metrics.
    """
    results = []
    for m_type in model_types:
        if m_type not in SUPPORTED_MODELS:
            continue
        t0 = time.perf_counter()
        model = GenomicAnomalyModel(
            contamination=contamination,
            random_state=random_state,
            model_type=m_type,
        )
        anomalies, scored_windows, _, severity_counts = model.fit_predict_analysis(features, dataset_name)
        elapsed_ms = round((time.perf_counter() - t0) * 1000, 2)
        scores = [w["score"] for w in scored_windows]
        results.append({
            "model_type": m_type,
            "anomaly_count": len(anomalies),
            "window_count": len(scored_windows),
            "mean_score": round(float(np.mean(scores)), 3) if scores else 0.0,
            "max_score": round(float(np.max(scores)), 3) if scores else 0.0,
            "execution_ms": elapsed_ms,
            "severity_counts": severity_counts,
            "top_anomalies": anomalies[:5],
            "pca_sample": [
                {"pc1": float(w.get("pc1", 0.0)), "pc2": float(w.get("pc2", 0.0)), "is_anomaly": bool(w["is_anomaly"]), "score": float(w["score"])}
                for w in scored_windows[:120]
            ],
        })
    return results
