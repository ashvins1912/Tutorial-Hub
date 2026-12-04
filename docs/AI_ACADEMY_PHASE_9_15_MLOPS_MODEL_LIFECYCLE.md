# Phase 9.15 — Production MLOps & Model Lifecycle Engineering

## Learning outcomes
By the end, learners can explain experiment tracking, reproducibility, model registries, dataset lineage, release gates, drift monitoring, retraining controls and rollback.

## 1. Experiment tracking
An experiment is more than a score. Persist the model/artifact digest, code commit, hyperparameters, prompt and retrieval configuration, dataset snapshot and hash, preprocessing version, evaluation suite version, random seed, environment, metrics, tags and operator. Compare champion and challenger on the same evaluation snapshot. Separate quality, safety, latency and cost; never optimize one metric in isolation.

## 2. Dataset lineage and governance
Represent the dataset as immutable versioned snapshots. Record source provenance, extraction time, schema, preprocessing code/version, train/validation/test split strategy, content hash, label provenance, PII classification, consent, retention and access policy. Use time-aware splits for temporal data and prevent leakage between training and evaluation. Feedback data is untrusted until reviewed.

## 3. Model registry and state machine
A registry stores immutable artifacts and metadata. A typical lifecycle is development → staging → production → archived. A transition is a controlled event, not a rename. Require evaluation thresholds, safety/security checks, complete lineage, compatibility checks and an authorized human approval. Failed candidates remain available for audit but cannot receive production traffic.

## 4. Deployment strategies
- Shadow: duplicate eligible requests to a candidate, but do not use candidate output for users.
- Canary: route a small, monitored traffic fraction to a candidate, then increase only when guardrails remain healthy.
- Blue/green: keep two production environments and switch traffic after validation; retain a fast switch-back.
- Champion/challenger: compare candidates using the same representative workload and evaluation protocol.
Define stop conditions before rollout: quality regression, safety violations, error rate, p95/p99 latency and cost budget.

## 5. Drift monitoring
Feature/data drift describes input distribution changes. Prediction or embedding drift describes changes in model outputs or representations. Concept drift is a change in the relationship between inputs and desired outcomes; it often requires delayed labels or user feedback. Monitor quality, calibration, slices, missingness and business outcomes in addition to statistical distance. A drift alert is a prompt to investigate, not proof that retraining is needed.

## 6. Controlled retraining
Create a new dataset snapshot, review labels and permissions, version preprocessing, train an isolated challenger, evaluate against fixed holdouts, check safety and subgroup performance, compare against champion, then request approval. Avoid automatic promotion from a retraining job. Record why the new candidate wins and which risks remain.

## 7. Rollback and incident response
Keep previous known-good artifacts and compatible runtime/configuration. Rollback moves the active deployment pointer to a known immutable version; it does not overwrite model history. Verify health, policy behavior, latency and representative evaluations after switching. Preserve traces and the failed release for post-incident analysis.

## Lab limitations
The in-app simulator is deterministic and offline. It does not train models, connect to a registry, ingest datasets, measure live drift, or deploy/rollback services. Metrics and thresholds are teaching assumptions. Production thresholds must be calibrated to the application, data slices, risk and operating environment.

## Practical exercise
Design a release record for a support assistant. Include artifact digest, dataset hash, prompt/config version, preprocessing version, evaluation suite, safety result, latency/cost, approval identity and rollback target. Then write a promotion policy that blocks incomplete lineage and any safety regression.
