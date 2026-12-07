import type { AcademyPhase } from './aiEngineeringCurriculum';

const lesson = (item: AcademyPhase['modules'][number]['lessons'][number]) => item;

export const LLM_FINE_TUNING_ENGINEERING_PHASE: AcademyPhase = {
  id: 'llm-fine-tuning-engineering',
  title: '11 · LLM Fine-Tuning Engineering',
  subtitle: 'From adaptation decisions and data quality to LoRA/QLoRA training, evaluation and deployment',
  outcome: 'Design, implement, evaluate and defend a reproducible fine-tuning system with measurable quality, safety, memory and serving trade-offs.',
  modules: [
    {
      id: 'fine-tuning-foundations',
      title: '1. Model adaptation and the LLM lifecycle',
      outcome: 'Choose prompting, RAG or fine-tuning based on the failure mode, not hype.',
      lessons: [
        lesson({
          id: 'ft-lifecycle-strategy', title: 'Pre-training, instruction tuning and the adaptation decision', level: 'Beginner', duration: '75 min',
          why: 'A fine-tuning project is expensive if the actual problem is stale knowledge, weak retrieval or a missing product rule. First locate the failure in the model lifecycle.',
          analogy: 'Pre-training is a broad education, supervised fine-tuning is role-specific coaching, preference optimization is feedback on competing answers, and RAG is an up-to-date reference desk.',
          explanation: 'Pre-training learns broad statistical structure from large corpora. Continued pre-training adapts representations to a domain corpus, usually with a next-token objective. Supervised fine-tuning (SFT) teaches task behavior from prompt/response examples. Preference optimization changes which responses are favored. Prompting changes context at inference time but not weights. RAG retrieves current, attributable evidence and places it in context. Fine-tuning is most useful for stable behavior, style, task formats or repeated transformations; it is not a dependable mechanism for frequently changing facts. A combined design can use RAG for fresh evidence and fine-tuning for consistent behavior. Catastrophic forgetting, data memorization and distribution shift must be measured, not assumed away.',
          keyPoints: ['Pre-training learns general representations; SFT teaches task behavior.', 'Prompting changes runtime context; fine-tuning changes model parameters.', 'Use RAG for fresh, attributable facts and fine-tuning for stable behavior.', 'Evaluate catastrophic forgetting and out-of-domain regressions.', 'Start with a prompted baseline and a versioned evaluation set.'],
          workedExample: 'A support assistant must cite today’s refund policy and always emit a fixed JSON schema. Store the changing policy in RAG; use SFT for the stable schema and response workflow. A 5,000-word system prompt may be simpler until evaluation proves a fine-tune is worthwhile.',
          code: 'def choose_stack(changing_facts: bool, stable_behavior: bool, labeled_examples: bool):\n    if changing_facts and stable_behavior and labeled_examples: return "RAG + SFT"\n    if changing_facts: return "RAG"\n    if stable_behavior and labeled_examples: return "Evaluate SFT"\n    return "Prompting baseline"',
          steps: [
            { title: 'Define failure', detail: 'Separate missing knowledge, wrong behavior, formatting and reasoning failures.', input: 'Real user failures', output: 'Failure taxonomy', failure: 'Fine-tuning is chosen before diagnosing the cause.' },
            { title: 'Build baseline', detail: 'Evaluate prompting and retrieval on fixed held-out cases.', input: 'Representative examples', output: 'Baseline quality and latency', failure: 'Only cherry-picked demos are measured.' },
            { title: 'Choose adaptation', detail: 'Compare prompting, RAG, SFT and combined architecture.', input: 'Failure taxonomy and baseline', output: 'Decision record', failure: 'Changing facts are embedded in weights.' },
            { title: 'Define regression guard', detail: 'Add general capability, safety and domain slices.', input: 'Baseline outputs', output: 'Release acceptance criteria', failure: 'Only target-task gains are tracked.' }
          ],
          question: { prompt: 'Where should frequently changing product prices live?', options: ['Only in fine-tuned weights', 'In an authorized retrieval or transactional data source', 'In the model name', 'In a larger LoRA rank'], explanation: 'Changing facts need a current source of truth. Fine-tuning is better suited to stable task behavior.' },
          project: 'Create an adaptation decision memo for a brand-support assistant. Compare prompt-only, RAG, SFT and RAG+SFT on 30 representative cases; report quality, latency, data requirements and failure modes.',
          pitfalls: ['Treating fine-tuning as a database update.', 'Skipping the prompted baseline.', 'Claiming adapters prevent catastrophic forgetting in every deployment.', 'Evaluating only in-domain examples.'],
          next: 'Dataset governance, chat templates and SFT'
        }),
        lesson({
          id: 'ft-data-governance', title: 'Dataset engineering, provenance and supervised fine-tuning', level: 'Intermediate', duration: '100 min',
          why: 'Training optimizes exactly the distribution it receives. Duplicates, leakage, inconsistent labels, unauthorized records and malformed chat templates can turn a large dataset into a harmful training signal.',
          analogy: 'A training set is a curriculum. If answer keys are wrong or exam questions leak into practice, more study reinforces the wrong behavior.',
          explanation: 'Define a dataset contract with stable IDs, provenance, license/consent status, retention policy, quality labels and PII handling. Normalize examples into the base model’s chat template and verify tokenized boundaries. Use assistant-only loss masking where the training objective requires it; do not accidentally train on user/system tokens as target completions. Deduplicate exact and near-duplicate records before splitting. Split by source, customer, time or conversation group to prevent leakage. Keep train, validation and untouched test sets separate. Semi-supervised workflows may use unlabeled domain text for continued pre-training or carefully filtered pseudo-labels, but pseudo-labels need confidence thresholds and human audits.',
          keyPoints: ['Record provenance, authorization, retention and deletion lineage.', 'Normalize roles and serialize with the exact model chat template.', 'Mask loss to intended assistant tokens when appropriate.', 'Deduplicate before splitting and split by leakage boundary.', 'Keep an untouched test set; audit pseudo-label quality in semi-supervised data.'],
          workedExample: 'For invoice extraction, store an approved input document plus the target JSON and source-page evidence. Two near-identical invoices from the same customer should not land in train and test, or the evaluation may measure memorization rather than extraction generalization.',
          code: 'from datasets import Dataset\nrows = [{"messages": [{"role": "user", "content": "Extract invoice total: $42.00"}, {"role": "assistant", "content": "{\\"total\\":42.00}"}]}]\ndataset = Dataset.from_list(rows)\n# Apply tokenizer.apply_chat_template(..., tokenize=True, add_generation_prompt=False)\n# Validate role order, truncation and assistant loss masks before training.',
          steps: [
            { title: 'Govern sources', detail: 'Verify rights, consent, purpose limitation and retention.', input: 'Candidate corpora', output: 'Approved source manifest', failure: 'Unclear license or personal data enters training.' },
            { title: 'Normalize examples', detail: 'Clean text, canonicalize schema and render the model chat template.', input: 'Raw records', output: 'Validated token sequences', failure: 'Wrong template or truncated target.' },
            { title: 'Remove leakage', detail: 'Deduplicate and group-split by source/customer/time.', input: 'Normalized examples', output: 'Train/validation/test manifests', failure: 'Near duplicates cross split boundaries.' },
            { title: 'Audit quality', detail: 'Review slices, labels, refusals and pseudo-label confidence.', input: 'Split datasets', output: 'Dataset card and quality report', failure: 'Synthetic label errors dominate the set.' }
          ],
          question: { prompt: 'Why split by customer or source group instead of randomly splitting every row?', options: ['It guarantees lower training loss', 'It reduces leakage from near-duplicate or related records', 'It removes the need for a test set', 'It makes tokenization deterministic'], explanation: 'Group-aware splits better estimate generalization to unseen sources and reduce contamination.' },
          project: 'Build an invoice SFT dataset pipeline with JSONL input, provenance checks, PII/secret detection, exact and near-duplicate reporting, chat-template rendering, group-aware splits and a dataset card.',
          pitfalls: ['Training on test examples through near duplicates.', 'Treating public availability as permission to train.', 'Ignoring assistant-token masks and truncation.', 'Using synthetic labels without sampling audits.'],
          next: 'LoRA mathematics and parameter-efficient training'
        })
      ]
    },
    {
      id: 'fine-tuning-methods',
      title: '2. Training objectives and preference alignment',
      outcome: 'Understand SFT, semi-supervised adaptation, RLHF and direct preference optimization.',
      lessons: [
        lesson({
          id: 'ft-objectives-rlhf-dpo', title: 'SFT, semi-supervised learning, RLHF and DPO', level: 'Advanced', duration: '120 min',
          why: 'The data format and optimization objective determine what the model learns. Similar-sounding alignment methods have different pipelines, costs and failure modes.',
          analogy: 'SFT is learning from worked examples. Preference learning is comparing two drafts and explaining which is better. RLHF adds a learned scoring model and an optimization loop.',
          explanation: 'SFT minimizes next-token cross-entropy on desired assistant outputs. Continued pre-training uses unlabeled domain text with a language-modeling objective and is not the same as pseudo-labeled SFT. RLHF commonly collects ranked responses, trains a reward model, then optimizes a policy (for example with PPO) while constraining drift from a reference policy. DPO uses chosen/rejected pairs and a reference policy to optimize a preference objective without a separately deployed reward-model training stage. Preference labels need clear rubrics, annotator agreement and safety review. None of these methods guarantees truth or safety; independent evaluations and policy controls remain necessary.',
          keyPoints: ['SFT learns demonstrations through token-level likelihood.', 'Continued pre-training learns from unlabeled text; pseudo-labeling adds generated targets.', 'RLHF typically includes preference collection, reward modeling and policy optimization.', 'DPO learns from pairwise preferences without a separate reward-model optimization loop.', 'Measure reward hacking, over-refusal, bias and general capability regressions.'],
          workedExample: 'For an HR assistant, SFT teaches the approved response structure. Preference pairs rank a privacy-preserving redirect above an answer that reveals salary data. Backend authorization still prevents access to compensation records; a preference-trained model is not the security boundary.',
          code: 'from trl import SFTTrainer, DPOTrainer\n# SFT: train on approved prompt/completion demonstrations.\n# DPO: provide {prompt, chosen, rejected} pairs plus a reference policy.\n# RLHF: preference data -> reward model -> policy optimization (e.g. PPO).\n# Keep held-out safety and capability evaluations independent.',
          steps: [
            { title: 'Specify behavior', detail: 'Write a rubric with correctness, helpfulness, privacy and refusal criteria.', input: 'Product policy', output: 'Annotation guide', failure: 'Annotators optimize vague preferences.' },
            { title: 'Collect signals', detail: 'Create demonstrations or pairwise rankings with confidence and provenance.', input: 'Prompts and candidate answers', output: 'SFT or preference dataset', failure: 'Inconsistent or unsafe labels.' },
            { title: 'Train objective', detail: 'Select SFT, continued pre-training, DPO or reward-model policy loop.', input: 'Validated dataset', output: 'Versioned checkpoint/adapter', failure: 'Objective mismatched to available labels.' },
            { title: 'Audit behavior', detail: 'Test safety, helpfulness, bias, over-refusal and general tasks.', input: 'Candidate model', output: 'Alignment evaluation report', failure: 'Reward hacking or narrow benchmark overfit.' }
          ],
          question: { prompt: 'Which statement best distinguishes DPO from a typical RLHF pipeline?', options: ['DPO needs no preference data', 'DPO directly optimizes preference pairs against a reference policy without a separately trained reward-model stage', 'DPO is just prompt engineering', 'DPO guarantees safe outputs'], explanation: 'DPO is a preference-optimization method that avoids the separate reward-model training and PPO policy-optimization loop used in a common RLHF setup.' },
          project: 'Build a preference data collection and DPO experiment plan for an HR policy assistant. Include rubric, annotator agreement, safety review, chosen/rejected examples, beta sweep and held-out regression evaluation.',
          pitfalls: ['Equating RLHF and DPO.', 'Treating annotator preference as objective truth.', 'Assuming alignment training replaces authorization.', 'Reporting reward-model score as user value.'],
          next: 'LoRA low-rank updates and gradient math'
        }),
        lesson({
          id: 'ft-loss-optimization', title: 'Training loop, loss functions and optimization diagnostics', level: 'Intermediate', duration: '105 min',
          why: 'A training run can finish successfully while learning the wrong thing. Understanding loss, gradients, optimizer state and checkpoints makes failures diagnosable.',
          analogy: 'Loss is a scoreboard, gradients are local directions for improvement, and the optimizer controls the size and history of each step.',
          explanation: 'For next-token SFT, cross-entropy is computed between target token distributions and model predictions, usually ignoring masked positions. Backpropagation applies the chain rule to compute gradients. AdamW maintains first and second moment estimates and applies decoupled weight decay. Learning rate, warmup, effective batch size, gradient accumulation, clipping and sequence length affect stability. Track training and validation loss together: a falling training loss with rising validation loss suggests overfitting. Save checkpoints, optimizer/scheduler state, tokenizer, template, dataset fingerprint, seeds and config for reproducibility.',
          keyPoints: ['Cross-entropy is evaluated on intended target tokens, not necessarily every serialized token.', 'Gradient accumulation increases effective batch size without a larger microbatch.', 'AdamW moment states add memory beyond model weights.', 'Validation loss and task metrics reveal overfitting and objective mismatch.', 'Checkpoint the complete training state and data/config lineage.'],
          workedExample: 'With microbatch 2 and gradient accumulation 8, the effective batch is 16 sequences per optimizer step (assuming one device and no distributed scaling). If validation loss rises while training loss falls, stop and inspect leakage, epochs and data quality.',
          code: 'from transformers import TrainingArguments\nargs = TrainingArguments(\n    output_dir="runs/support-sft", learning_rate=2e-4,\n    per_device_train_batch_size=2, gradient_accumulation_steps=8,\n    warmup_ratio=0.03, num_train_epochs=2,\n    evaluation_strategy="steps", save_strategy="steps",\n    logging_steps=10, bf16=True, report_to="none"\n)\n# Pin library versions and verify argument names for the installed release.',
          steps: [
            { title: 'Establish baseline', detail: 'Record base-model loss and task metrics on fixed splits.', input: 'Model and dataset', output: 'Baseline report', failure: 'No reproducible baseline.' },
            { title: 'Configure run', detail: 'Choose precision, microbatch, accumulation, schedule and checkpoint policy.', input: 'Hardware budget', output: 'Training config', failure: 'OOM or unstable learning rate.' },
            { title: 'Monitor learning', detail: 'Track train/validation loss, gradient norms and throughput.', input: 'Training telemetry', output: 'Run diagnostics', failure: 'Overfitting or exploding gradients go unnoticed.' },
            { title: 'Package evidence', detail: 'Save checkpoint, tokenizer, config, seeds and dataset fingerprints.', input: 'Completed run', output: 'Reproducible experiment bundle', failure: 'Cannot reproduce or roll back the run.' }
          ],
          question: { prompt: 'Training loss falls but validation loss rises for several evaluations. What is the most likely interpretation?', options: ['The model is necessarily improving', 'The run may be overfitting or the validation distribution differs', 'The tokenizer has no vocabulary', 'GPU memory is automatically leaking'], explanation: 'Diverging training and validation curves are a classic overfitting or distribution-mismatch signal.' },
          project: 'Implement a reproducible SFT experiment with fixed dataset fingerprints, config serialization, gradient accumulation, periodic evaluation/checkpoints and a plot/report comparing training and validation loss.',
          pitfalls: ['Changing multiple hyperparameters without controlled experiments.', 'Using the test set for early stopping.', 'Saving only adapter weights without tokenizer/template/config metadata.', 'Ignoring gradient norms and throughput.'],
          next: 'Parameter-efficient fine-tuning and LoRA'
        })
      ]
    },
    {
      id: 'fine-tuning-peft',
      title: '3. LoRA, PEFT and quantization mathematics',
      outcome: 'Derive trainable parameter counts and estimate model memory before reserving hardware.',
      lessons: [
        lesson({
          id: 'ft-lora-math', title: 'LoRA: low-rank adaptation from first principles', level: 'Advanced', duration: '110 min',
          why: 'Full fine-tuning stores gradients and optimizer states for billions of parameters. LoRA focuses optimization on a much smaller trainable update.',
          analogy: 'Instead of rewriting an entire book, LoRA learns a compact set of corrections that can be applied to the frozen original.',
          explanation: 'For a frozen weight matrix W in R^(d_out x d_in), LoRA represents the update as ΔW = (alpha/r) B A, where A is in R^(r x d_in), B is in R^(d_out x r), and rank r is much smaller than the matrix dimensions. The trainable parameter count is r(d_in+d_out), compared with d_in*d_out for full updates. The forward pass becomes Wx + (alpha/r)BAx. Rank, target modules, scaling, dropout and initialization affect capacity and stability. LoRA reduces trainable parameters and optimizer state, but activations, base weights and runtime overhead still matter. Adapters are task-specific artifacts and can be swapped or merged depending on serving requirements.',
          keyPoints: ['ΔW = (alpha/r)BA is a low-rank approximation to the weight update.', 'Trainable parameters: r(d_in+d_out) per adapted matrix.', 'Rank and target modules trade capacity, memory and latency.', 'Frozen base weights still occupy memory and require forward computation.', 'Adapter merge, composition and versioning need compatibility checks.'],
          workedExample: 'For a 4096×4096 projection, full tuning updates 16,777,216 weights. A rank-16 LoRA update trains 16×(4096+4096)=131,072 parameters, about 0.78% of that matrix.',
          code: 'import torch.nn as nn\nclass LoRALinear(nn.Module):\n    def __init__(self, base, rank=16, alpha=32):\n        super().__init__(); self.base = base\n        for p in self.base.parameters(): p.requires_grad = False\n        self.A = nn.Parameter(torch.empty(rank, base.in_features))\n        self.B = nn.Parameter(torch.zeros(base.out_features, rank))\n        nn.init.kaiming_uniform_(self.A, a=5**0.5)\n        self.scale = alpha / rank\n    def forward(self, x):\n        return self.base(x) + (x @ self.A.T @ self.B.T) * self.scale',
          steps: [
            { title: 'Inspect target matrix', detail: 'Read input/output dimensions and identify attention/MLP projections.', input: 'Model architecture', output: 'Target module inventory', failure: 'Wrong module names or dimensions.' },
            { title: 'Derive adapter size', detail: 'Compute r(d_in+d_out) and compare with d_in*d_out.', input: 'Dimensions and rank', output: 'Trainable parameter budget', failure: 'Parameter count omits multiple layers.' },
            { title: 'Train adapter', detail: 'Freeze base weights and optimize A/B with a controlled schedule.', input: 'Base model and SFT data', output: 'Adapter checkpoint', failure: 'No trainable gradients or unstable scaling.' },
            { title: 'Validate integration', detail: 'Compare base, adapter and merged outputs plus latency.', input: 'Adapter and model revision', output: 'Compatibility and quality report', failure: 'Wrong base revision or merge mismatch.' }
          ],
          question: { prompt: 'For one d×d matrix, how many LoRA parameters are added at rank r?', options: ['d²', '2rd', 'r²', 'd/r'], explanation: 'A and B contain r×d and d×r parameters, totaling 2rd.' },
          project: 'Implement a LoRA linear layer in PyTorch. Verify parameter counts, frozen base gradients, zero-initialized update behavior and numerical equivalence after merging.',
          pitfalls: ['Claiming LoRA makes base weights free in memory.', 'Adapting every layer without measuring value.', 'Merging adapters into an incompatible base checkpoint.', 'Confusing rank with number of target modules.'],
          next: 'QLoRA, quantization and GPU memory budgets'
        }),
        lesson({
          id: 'ft-qlora-memory', title: 'QLoRA, 4-bit quantization and GPU memory engineering', level: 'Advanced', duration: '125 min',
          why: 'Model weights are only one part of training memory. A feasible run must account for activations, gradients, optimizer states, temporary buffers and allocator headroom.',
          analogy: 'Quantization is a compact encoding of a large library. It saves shelf space, but the reading desk, open books and working notes still need room.',
          explanation: 'Quantization maps floating-point values into a lower-bit representation using scales and zero-points or codebooks. QLoRA commonly stores frozen base weights in 4-bit formats while computing with a higher precision and training LoRA adapters. Techniques such as NF4, double quantization and paged optimizers reduce memory overhead in supported stacks. Do not claim that a 70B model automatically fits any consumer GPU: raw 4-bit weights alone are roughly 35 GB decimal before scales, runtime buffers, activations and context cache. Estimate sequence length, microbatch, gradient checkpointing, attention kernels, optimizer and GPU topology. Benchmark peak allocated and reserved memory on the actual stack.',
          keyPoints: ['4-bit storage reduces frozen weight footprint, not all training memory.', 'QLoRA trains adapters while keeping quantized base weights frozen.', 'NF4/double quantization/paged optimizers are implementation-specific choices.', 'Sequence length and microbatch strongly affect activation memory.', 'Measure peak allocated and reserved memory; leave safety headroom.'],
          workedExample: 'A 7B parameter model at an idealized 4 bits per parameter needs about 3.5 GB decimal for raw weights (7e9×0.5 bytes). Real QLoRA memory is higher due to quantization metadata, activations, adapters, kernels and runtime buffers.',
          code: 'import torch\nfrom transformers import BitsAndBytesConfig\nquant = BitsAndBytesConfig(\n    load_in_4bit=True, bnb_4bit_quant_type="nf4",\n    bnb_4bit_use_double_quant=True,\n    bnb_4bit_compute_dtype=torch.bfloat16\n)\n# After a representative training step, inspect torch.cuda.max_memory_allocated().',
          steps: [
            { title: 'Build memory model', detail: 'Estimate weights, adapters, optimizer, activations and runtime overhead.', input: 'Model config and workload', output: 'Memory budget with headroom', failure: 'Only raw weight bytes are counted.' },
            { title: 'Choose precision', detail: 'Select supported quantization and compute dtype for the hardware.', input: 'GPU capability and model', output: 'Quantization config', failure: 'Unsupported kernel or dtype.' },
            { title: 'Fit workload', detail: 'Tune sequence length, microbatch, checkpointing and accumulation.', input: 'Memory budget', output: 'Stable training configuration', failure: 'OOM during long examples or evaluation.' },
            { title: 'Profile and document', detail: 'Measure peak memory, throughput and quality against an unquantized baseline.', input: 'Representative run', output: 'Hardware evidence report', failure: 'A tiny smoke test is mistaken for capacity proof.' }
          ],
          question: { prompt: 'A 70B model at 4 bits has approximately how much raw weight storage before overhead?', options: ['3.5 GB', '35 GB decimal', '70 GB', '280 GB'], explanation: '70 billion × 0.5 bytes is about 35 GB decimal. Actual runtime and training memory is higher.' },
          project: 'Create a GPU memory estimator and run a QLoRA smoke test. Record GPU model/VRAM, library versions, peak allocated/reserved memory, tokens/sec, sequence length, microbatch and failure point.',
          pitfalls: ['Treating idealized 4-bit weight size as total VRAM.', 'Assuming 70B fits on one consumer GPU.', 'Ignoring context length and evaluation batch size.', 'Comparing runs with different hardware or token budgets.'],
          next: 'Build the end-to-end Hugging Face training pipeline'
        })
      ]
    },
    {
      id: 'fine-tuning-training-evaluation',
      title: '4. Implementation, evaluation and deployment',
      outcome: 'Turn a reproducible training run into a safe, measurable model release.',
      lessons: [
        lesson({
          id: 'ft-huggingface-pipeline', title: 'End-to-end Hugging Face SFT and QLoRA implementation', level: 'Advanced', duration: '150 min',
          why: 'A real fine-tuning workflow connects model/tokenizer selection, dataset transforms, training configuration, checkpoints and a repeatable inference artifact.',
          analogy: 'A model release is a manufacturing line: source materials, recipe, production run, inspection and packaging must all be traceable.',
          explanation: 'Select a base model by license, architecture, context length, tokenizer, language coverage, hardware and deployment constraints. Pin model and library revisions. Load tokenizer and chat template, validate EOS/padding behavior, preprocess datasets and inspect token-length distributions. Configure PEFT/LoRA targets and, where supported, 4-bit quantization. Use Transformers Trainer or TRL SFTTrainer with explicit train/eval splits, logging, checkpointing and reproducible seeds. Run a tiny overfit test to validate the pipeline, then a representative pilot. Save adapter, tokenizer, config, dataset fingerprint and training metadata. For inference, load the exact base revision plus adapter or merge in a controlled export job.',
          keyPoints: ['Choose a model by license, tokenizer, architecture and deployment fit.', 'Pin revisions and dependency versions for reproducibility.', 'Inspect chat template, EOS, padding and token lengths before training.', 'Smoke-test on a tiny subset before scaling the run.', 'Package adapter and metadata with the exact base model revision.'],
          workedExample: 'A private code-review assistant can be trained on approved internal review examples using an 8B open-weight model and LoRA. The code never needs to leave the organization if the full training and inference stack is self-hosted and telemetry is configured safely.',
          code: 'import torch\nfrom peft import LoraConfig, get_peft_model\nfrom transformers import AutoModelForCausalLM, AutoTokenizer\nbase_id = "your-approved-model"  # pin an immutable revision in production\ntok = AutoTokenizer.from_pretrained(base_id)\nmodel = AutoModelForCausalLM.from_pretrained(base_id, torch_dtype="auto", device_map="auto")\nconfig = LoraConfig(r=16, lora_alpha=32, lora_dropout=0.05, target_modules=["q_proj", "v_proj"], task_type="CAUSAL_LM")\nmodel = get_peft_model(model, config)\nmodel.print_trainable_parameters()\n# Attach a version-pinned TRL SFTTrainer and audited Dataset.',
          steps: [
            { title: 'Select model stack', detail: 'Verify license, model revision, tokenizer, architecture and hardware.', input: 'Task and constraints', output: 'Model decision record', failure: 'Incompatible license or unsupported modules.' },
            { title: 'Prepare data and config', detail: 'Apply chat template and set PEFT, quantization and training arguments.', input: 'Approved dataset', output: 'Reproducible training config', failure: 'Wrong target modules or template.' },
            { title: 'Run controlled training', detail: 'Smoke test, pilot, checkpoint and monitor throughput/quality.', input: 'Config and hardware', output: 'Adapter and run logs', failure: 'OOM, unstable loss or data pipeline bottleneck.' },
            { title: 'Export inference artifact', detail: 'Load adapter with pinned base or merge and validate equivalence.', input: 'Adapter and metadata', output: 'Versioned deployable artifact', failure: 'Missing tokenizer/template or base mismatch.' }
          ],
          question: { prompt: 'What must accompany a LoRA adapter for reproducible inference?', options: ['Only the adapter file', 'The exact base model revision plus tokenizer/chat-template and adapter configuration', 'Only the training loss screenshot', 'A larger prompt'], explanation: 'Adapters are relative to a base architecture and revision. Tokenizer, template and configuration are part of the artifact contract.' },
          project: 'Build a runnable Hugging Face SFT/QLoRA repository with environment lock, data validation, train/eval scripts, config YAML, smoke-test mode, checkpointing, adapter export and inference script. Include a README with hardware assumptions.',
          pitfalls: ['Using mutable model tags instead of pinned revisions.', 'Skipping tokenizer/template checks.', 'Treating a successful process exit as model quality evidence.', 'Publishing internal data or model artifacts accidentally.'],
          next: 'Evaluation, deployment, monitoring and rollback'
        }),
        lesson({
          id: 'ft-evaluation-deployment', title: 'Evaluation, model cards, serving and rollback', level: 'Advanced', duration: '120 min',
          why: 'Training loss is not a release criterion. A model can memorize, become slower, refuse too much or regress on general capabilities even as its loss improves.',
          analogy: 'A candidate model is a new aircraft configuration. It must pass independent flight tests and operational checks before passengers are moved onto it.',
          explanation: 'Compare base and candidate on the same held-out, contamination-checked suite. Measure task exact match/F1 or schema validity, human preference, safety/refusal behavior, privacy leakage, memorization, latency, throughput and cost. Slice by language, difficulty, customer type and edge cases. Use human review for high-impact outputs and calibrate LLM-as-judge against human labels. Publish a model card with intended use, limitations, training data summary, evaluation, risks and version lineage. Serve with explicit model/version routing, bounded concurrency, auth, observability and canary traffic. Define rollback triggers and retain the previous known-good artifact.',
          keyPoints: ['Compare candidate and base on identical held-out evaluation.', 'Measure capability, safety, privacy, latency, throughput and cost.', 'Use human calibration for automated judges.', 'Document intended use, data lineage and limitations in a model card.', 'Canary and rollback based on explicit thresholds.'],
          workedExample: 'A fine-tuned financial classifier improves macro-F1 from 0.81 to 0.86 but raises false bullish calls on crisis headlines. Slice-level evaluation reveals the regression; the release is blocked until the risk threshold is restored.',
          code: 'release = {"macro_f1_delta": 0.05, "safety_regression": 0.00, "p95_latency_delta_pct": 4, "held_out": True, "human_review": True}\nassert release["held_out"] and release["human_review"]\nassert release["safety_regression"] <= 0.02\nassert release["p95_latency_delta_pct"] <= 10\n# Promote only after all task-specific quality and operational gates pass.',
          steps: [
            { title: 'Run paired evaluation', detail: 'Evaluate base and candidate on frozen, held-out slices.', input: 'Model artifacts and test suite', output: 'Quality/safety comparison', failure: 'Test contamination or metric gaming.' },
            { title: 'Review risks', detail: 'Inspect memorization, privacy, bias and high-impact examples.', input: 'Evaluation failures', output: 'Risk register and sign-off', failure: 'Aggregate metrics hide harmful slices.' },
            { title: 'Stage serving', detail: 'Deploy canary with version routing, telemetry and traffic limits.', input: 'Approved artifact', output: 'Canary evidence', failure: 'No baseline or rollback path.' },
            { title: 'Promote or rollback', detail: 'Apply predeclared SLO and quality thresholds.', input: 'Canary metrics', output: 'Release decision', failure: 'Thresholds are changed after seeing results.' }
          ],
          question: { prompt: 'Which is a valid release gate for a fine-tuned model?', options: ['Training loss decreased', 'Held-out task quality improves without unacceptable safety, privacy or latency regressions', 'The adapter file is small', 'The demo looks fluent'], explanation: 'A release is a multi-dimensional quality and operations decision, not a training metric.' },
          project: 'Create a model evaluation and release report comparing base and candidate. Include task metrics, safety slices, memorization/privacy checks, human review, model card, canary plan and rollback triggers.',
          pitfalls: ['Using training loss as the only metric.', 'Ignoring rare but high-severity safety failures.', 'Shipping without rollback.', 'Leaving evaluation thresholds undocumented.'],
          next: 'Capstone: production domain assistant with defensible architecture'
        })
      ]
    },
    {
      id: 'fine-tuning-capstones',
      title: '5. Industry capstones and interview defense',
      outcome: 'Demonstrate practical fine-tuning judgment through end-to-end portfolio evidence.',
      lessons: [
        lesson({
          id: 'ft-industry-capstones', title: 'Capstone studio: extraction, text-to-SQL, support and private code review', level: 'Advanced', duration: '180 min',
          why: 'An engineering portfolio should show not only that a model trained, but why the approach was selected, how data was governed and how the release was proven safe and useful.',
          analogy: 'A capstone is a production design review: the artifact matters, but so do the trade-offs, evidence and ability to explain what could fail.',
          explanation: 'Choose one vertical and define a narrow contract. Invoice extraction should emit schema-validated JSON with evidence spans and confidence; text-to-SQL must use schema retrieval, read-only credentials, SQL validation and query budgets; customer support needs policy retrieval and escalation; code review needs approved repositories, private execution and security-aware evaluation. Train only on authorized examples. Compare a prompt baseline, RAG and fine-tuned model. Include failure analysis, cost and latency measurements, model card, deployment diagram, test suite and a reproducible demo. Never execute generated SQL or code without deterministic validation and sandbox controls.',
          keyPoints: ['Invoice extraction: schema validity, field-level evidence and abstention.', 'Text-to-SQL: schema grounding, read-only access, query validation and budgets.', 'Support: fresh policy via retrieval, stable tone/workflow via SFT.', 'Private code review: approved corpora, offline/self-hosted controls and leakage tests.', 'Portfolio evidence includes baseline comparison, evaluation, cost, risks and rollback.'],
          workedExample: 'For a Karnataka customer analytics Text-to-SQL assistant, retrieve the current schema, fine-tune only the stable query-planning format, validate generated SQL against an allowlist/read-only role and test date boundaries. Do not fine-tune customer records into the weights.',
          code: 'def approve_sql(sql: str, parser, allowed_tables: set[str]) -> str:\n    ast = parser.parse(sql)\n    assert ast.is_select_only()\n    assert ast.tables() <= allowed_tables\n    assert not ast.has_multiple_statements()\n    return sql + " LIMIT 500"\n# Execute with read-only credentials, statement timeout and audit logging.',
          steps: [
            { title: 'Scope capstone', detail: 'Define user, task contract, data boundary and success metric.', input: 'Industry problem', output: 'One-page problem statement', failure: 'Scope is too broad to evaluate.' },
            { title: 'Compare approaches', detail: 'Benchmark prompt, RAG and fine-tuning on the same examples.', input: 'Baseline and candidates', output: 'Decision and trade-off table', failure: 'Unequal test sets or hidden costs.' },
            { title: 'Build safeguards', detail: 'Add schema validation, authorization, abstention and audit trail.', input: 'Candidate application', output: 'Secure workflow', failure: 'Model output is trusted as executable instruction.' },
            { title: 'Defend evidence', detail: 'Present metrics, failure cases, costs, architecture and rollback.', input: 'Artifacts and reports', output: 'Portfolio and interview defense', failure: 'Claims cannot be reproduced.' }
          ],
          question: { prompt: 'What makes a Text-to-SQL capstone production-conscious?', options: ['The model can emit SQL quickly', 'Schema grounding plus AST/allowlist validation, read-only credentials, timeouts and audit', 'Training on a database dump', 'Executing every generated query as admin'], explanation: 'Generated SQL is untrusted. Deterministic authorization and query controls must protect the database.' },
          project: 'Deliver one capstone with source/data card, training config, adapter, inference API, baseline comparison, evaluation report, threat model, cost/latency report, architecture diagram and a five-minute demo.',
          pitfalls: ['Training on private production data without authorization.', 'Using generated SQL as a trusted command.', 'Claiming privacy because inference is local while logs or telemetry still export data.', 'Showing only a happy-path demo.'],
          next: 'Present the architecture and defend the trade-offs in an engineering interview'
        }),
        lesson({
          id: 'ft-engineering-interview', title: 'Engineering interview defense: explain the math and trade-offs', level: 'Advanced', duration: '90 min',
          why: 'Senior engineers must explain not only which library they used, but why the objective, adapter, hardware plan and release gates fit the problem.',
          analogy: 'A design review is not a vocabulary quiz. It asks you to defend assumptions, quantify trade-offs and explain what evidence would change your decision.',
          explanation: 'Be ready to derive the LoRA parameter formula, explain cross-entropy and gradient accumulation, estimate raw weight memory from parameter count and precision, distinguish weights from KV cache and activations, and describe quantization error. Explain why a 4-bit model still needs extra VRAM, why longer context increases activation/KV costs, how rank and target modules affect capacity, and why a fine-tune may not beat RAG. Defend data governance, leakage controls, held-out evaluation, safety slices, canary deployment and rollback. Use measured values from your own run rather than generic benchmark claims.',
          keyPoints: ['Derive LoRA trainable parameters and quantify savings.', 'Estimate raw weights: parameters × bytes per parameter; add runtime overhead.', 'Separate training activations/optimizer state from inference KV cache.', 'Explain quantization quality/performance trade-offs.', 'Defend data, evaluation, privacy and deployment decisions with evidence.'],
          workedExample: 'For a 13B model in FP16, raw weights are about 26 GB decimal before runtime overhead. A 4-bit representation is about 6.5 GB raw, not a guarantee that a full training or long-context serving workload fits in that memory.',
          code: 'def raw_weight_gb(parameters: int, bits_per_parameter: int) -> float:\n    return parameters * bits_per_parameter / 8 / 1_000_000_000\nprint(raw_weight_gb(13_000_000_000, 16))  # 26.0 GB decimal, idealized',
          steps: [
            { title: 'Derive', detail: 'Write the LoRA update and parameter count from matrix dimensions.', input: 'Architecture dimensions', output: 'Correct derivation', failure: 'Confusing rank with hidden size.' },
            { title: 'Estimate', detail: 'Calculate weight, optimizer, activation and serving memory separately.', input: 'Model and workload config', output: 'Capacity estimate', failure: 'Double counting or omitted overhead.' },
            { title: 'Compare', detail: 'Explain why prompting, RAG, SFT, LoRA and QLoRA differ.', input: 'Task constraints', output: 'Defensible architecture choice', failure: 'Tool-first rather than problem-first design.' },
            { title: 'Defend release', detail: 'Use test results and risk evidence to justify ship/rollback.', input: 'Evaluation and operations reports', output: 'Engineering decision record', failure: 'Unverifiable claims or missing rollback.' }
          ],
          question: { prompt: 'Does a 4-bit weight estimate equal the total VRAM required for training?', options: ['Yes, exactly', 'No; activations, optimizer states, adapters, kernels and runtime buffers add memory', 'Only for 70B models', 'Only when using LoRA'], explanation: 'Raw weight bytes are a lower-bound component, not a complete training memory estimate.' },
          project: 'Create a two-page interview defense sheet with LoRA derivation, QLoRA memory budget, objective comparison, dataset governance, evaluation gates and measured capstone results.',
          pitfalls: ['Quoting theoretical memory as measured memory.', 'Confusing KV cache with training activations.', 'Claiming one technique is universally best.', 'Ignoring license and operational constraints.'],
          next: 'Use the capstone evidence as a reproducible portfolio artifact'
        })
      ]
    }
  ]
};
