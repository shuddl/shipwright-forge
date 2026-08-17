# Product Forge Analyzer (PFA)

> **Meta-skill that decomposes any complex product build into executable skills, identifies risk/infeasibility, and auto-generates remediation skill files.**

## What It Does

Give it a product description (spec, PRD, pitch, or just a conversation). It returns:

| Output | Description |
|--------|-------------|
| **Skill Matrix** | Every capability needed, categorized by dimension |
| **Feasibility Map** | ✅ Feasible / ⚠️ Conditional / 🔴 Infeasible / ❓ Unknown |
| **Risk Assessment** | 8-dimension scoring → 🟢 Low / 🟡 Medium / 🔴 High / ⚫ Critical |
| **Dependency Graph** | What blocks what, critical path identification |
| **Build Sequence** | Topologically-sorted execution order |
| **Skill Files** | Auto-generated SKILL.md for every high-risk/infeasible item |

## Quick Start

### 1. Full Analysis
```bash
python3 scripts/analyze_product.py \
  --spec examples/estait_spec.json \
  --output analysis_output.json \
  --skills-dir generated-skills
```

### 2. Iterative Discovery (Delta Mode)
```bash
python3 scripts/analyze_product.py \
  --spec updated_spec.json \
  --delta analysis_output.json \
  --output delta_analysis.json
```

### 3. In Conversation with Claude
Just describe your product and say:
- "Analyze this product build"
- "What skills do I need?"
- "What's infeasible or high-risk?"
- "Generate skill files for the risky parts"
- "Check for additional skills I'm missing"

## Architecture

```
product-forge-analyzer/
├── SKILL.md                          # Main skill definition (Claude reads this)
├── README.md                         # This file
├── scripts/
│   └── analyze_product.py            # Core analysis engine (Python)
├── schemas/
│   └── product_spec.schema.json      # JSON schema for product specs
├── templates/                        # (Embedded in analyze_product.py)
├── examples/
│   └── estait_spec.json              # Sample: Estait voice real estate AI
└── generated-skills/                 # Output: auto-generated skill files
    ├── voice-pipeline---speech-to-text.skill.md
    ├── conversation-engine.skill.md
    ├── automated-offer-negotiation.skill.md
    └── ... (one per high-risk item)
```

## Risk Scoring Model

Each skill is scored 1-5 on 8 dimensions:

| Dimension | What It Measures |
|-----------|-----------------|
| Technical Complexity | How hard is the implementation? |
| Integration Risk | How many components depend on this? |
| Data Risk | Could data loss/corruption occur? |
| Security Risk | Attack surface or compliance exposure? |
| Vendor Risk | Third-party stability/pricing dependency? |
| Scale Risk | Will this break at 10x/100x? |
| Timeline Risk | Could this blow the schedule? |
| Knowledge Risk | Does the team know how to do this? |

**Composite score → Risk Level:**
- Average ≤ 1.5 → 🟢 LOW
- Average ≤ 2.5 → 🟡 MEDIUM  
- Average ≤ 3.5 → 🔴 HIGH → *Skill file generated*
- Average > 3.5 → ⚫ CRITICAL → *Skill file generated*

## Generated Skill File Format

Every high-risk/infeasible skill gets a complete SKILL.md containing:

1. **Problem Statement** — What it solves, why it's flagged
2. **Context** — Dimension, complexity, dependencies, effort, tooling
3. **Recommended Approach** — Best-known implementation pattern
4. **Alternative Approaches** — Fallback options with pros/cons matrix
5. **Validation Criteria** — Checkboxes for "how to know it works"
6. **Failure Modes** — What breaks, detection, impact, recovery
7. **Mitigation Playbook** — Before/during/after/if-it-fails procedures
8. **Go/No-Go Criteria** — Decision framework for whether to proceed

## How to Write a Product Spec

You can write specs at any fidelity. The analyzer handles:

**Minimal (text only):**
```bash
python3 scripts/analyze_product.py --text "Voice AI for real estate"
```
→ Claude fills in the skill decomposition during conversation.

**Structured (JSON):**
See `schemas/product_spec.schema.json` for the full schema. Key fields:
- `name` — Product name
- `description` — What it does
- `tech_stack` — Chosen technologies
- `skills[]` — Pre-identified capabilities with risk scores

**In conversation:**
Just describe your product naturally. Claude will:
1. Decompose it into skills using the SKILL.md framework
2. Score each skill's risk
3. Generate skill files for flagged items
4. Propose build sequence

## Iterative Usage Pattern

The PFA is designed for repeated use as your build evolves:

```
Session 1: "Here's my product idea" → Full analysis
Session 2: "We added payment processing" → Delta analysis (new skills)
Session 3: "We switched from Telnyx to Twilio" → Risk re-assessment
Session 4: "What am I still missing?" → Coverage gap detection
```

## Demo Output (Estait)

```
Product Forge Analysis: Estait — Voice-First Real Estate AI
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

Total Skills: 10
Feasible: 3 | Conditional: 6 | Infeasible: 1

Risk: 🟢 1 | 🟡 2 | 🔴 4 | ⚫ 3

Critical Path:
  Telephony → STT → Conversation Engine → TTS

Build Sequence:
  1. Telephony Integration
  2. Voice Pipeline - STT
  3. MLS Data Integration  
  4. Property Search Engine
  5. User Profile System
  6. Conversation Engine
  7. Voice Pipeline - TTS
  8. Legal Compliance Framework
  9. Tour Scheduling Engine
  10. Automated Offer Negotiation (INFEASIBLE → pivot to copilot)

Skill Files Generated: 8
```

## License

Internal tool. Built by Product Forge Analyzer for Spencer / THE FORGE.
