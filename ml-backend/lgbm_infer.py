"""Pure-Python LightGBM JSON tree-ensemble inference (zero runtime ML dependencies)."""

from __future__ import annotations

import math
from typing import List


def _eval_tree(node: dict, x: List[float]) -> float:
    while "leaf_value" not in node:
        feat_idx = node["split_feature"]
        thresh = node["threshold"]
        val = x[feat_idx]
        if math.isnan(val):
            go_left = node.get("default_left", True)
        else:
            go_left = val <= thresh
        node = node["left_child"] if go_left else node["right_child"]
    return float(node["leaf_value"])


def predict_lgbm_json(model_dump: dict, feature_rows: List[List[float]]) -> List[float]:
    trees = model_dump["tree_info"]
    preds: List[float] = []
    for x in feature_rows:
        total = 0.0
        for t in trees:
            total += _eval_tree(t["tree_structure"], x)
        preds.append(total)
    return preds
