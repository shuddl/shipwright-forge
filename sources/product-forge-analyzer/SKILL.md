---
name: product-forge-analyzer
description: >
  Meta-skill that decomposes complex product builds into executable skill requirements,
  identifies developmentally infeasible and high-risk components, and auto-generates
  remediation skill files. Use when a user describes a product to build and needs a
  complete capability map, risk assessment, and generated skill files for execution.
  Triggers: "analyze this product", "what skills do I need to build X", "decompose this build",
  "generate skills for this project", "what's risky/infeasible about this build".
---

# Product Forge Analyzer (PFA)

A meta-skill that takes any complex product specification and produces:
1. **Complete Skill Decomposition** — every capability needed to build the product
2. **Feasibility Assessment** — what's buildable vs. what's not (and why)
3. **Risk Matrix** — high/medium/low risk items with mitigation strategies
4. **Generated Skill Files** — production-ready SKILL.md files for every high-risk and infeasible component
5. **Iterative Discovery** — callable interface to request additional skills as the build evolves

---

## How It Works

### Phase 1: Product Intake & Decomposition

When the user provides a product description (spec, PRD, pitch, or conversational description):

1. **Extract Core Dimensions** — Parse the product into these layers:
   - **Frontend/UI** — screens, components, interactions, responsive requirements
   - **Backend/API** — services, endpoints, data models, business logic
   - **Infrastructure** — hosting, CI/CD, monitoring, scaling
   - **Data** — storage, pipelines, migrations, analytics
   - **Integrations** — third-party APIs, webhooks, auth providers, payment
   - **AI/ML** — models, training, inference, prompt engineering
   - **Security** — auth, encryption, compliance, access control
   - **Operations** — deployment, monitoring, alerting, incident response
   - **Business Logic** — domain-specific rules, workflows, state machines
   - **Content** — copy, media, templates, localization

2. **Generate Skill Inventory** — For each dimension, enumerate specific skills needed:
   ```
   SKILL: [Name]
   DIMENSION: [Which layer]
   COMPLEXITY: [1-10]
   DEPENDENCIES: [Other skills required first]
   ESTIMATED_EFFORT: [hours/days/weeks]
   TOOLING: [Frameworks, libraries, services needed]
   ```

### Phase 2: Feasibility & Risk Assessment

For each skill in the inventory, evaluate:

#### Feasibility Classification
- **✅ FEASIBLE** — Proven patterns exist, well-understood, low ambiguity
- **⚠️ CONDITIONALLY FEASIBLE** — Possible but depends on constraints (budget, timeline, team)
- **🔴 INFEASIBLE** — Cannot be done as specified (technical limitation, regulatory, physics)
- **❓ UNKNOWN** — Insufficient information to assess; requires research spike

#### Risk Classification
- **🟢 LOW RISK** — Standard implementation, abundant references, reversible decisions
- **🟡 MEDIUM RISK** — Some unknowns, moderate complexity, needs validation
- **🔴 HIGH RISK** — Novel territory, high complexity, hard to reverse, single points of failure
- **⚫ CRITICAL RISK** — Could kill the entire product if it fails

#### Risk Factors Evaluated
For each skill, score these dimensions (1-5):
- **Technical Complexity** — How hard is the implementation itself?
- **Integration Risk** — How many other components depend on this?
- **Data Risk** — Could data loss/corruption occur?
- **Security Risk** — Attack surface or compliance exposure?
- **Vendor Risk** — Dependency on third-party stability/pricing?
- **Scale Risk** — Will this break at 10x/100x load?
- **Timeline Risk** — Could this blow the schedule?
- **Knowledge Risk** — Does the team know how to do this?

### Phase 3: Skill File Generation

For every item classified as **HIGH RISK**, **CRITICAL RISK**, or **INFEASIBLE**, auto-generate a dedicated SKILL.md file containing:

1. **Problem Statement** — What this skill solves and why it's flagged
2. **Recommended Approach** — Best-known pattern or workaround
3. **Alternative Approaches** — Fallback options if primary fails
4. **Validation Criteria** — How to know it's working correctly
5. **Failure Modes** — What breaks and how to detect it
6. **Mitigation Playbook** — Step-by-step risk reduction
7. **Dependencies & Prerequisites** — What must exist before attempting
8. **Estimated Effort** — Time and resource requirements
9. **Go/No-Go Criteria** — Decision framework for whether to proceed

### Phase 4: Iterative Discovery (The Plugin Interface)

The PFA is designed to be **called repeatedly** as the build evolves. On subsequent calls:

1. **Delta Analysis** — Compare current skill inventory against previous
2. **New Skill Detection** — Identify skills that emerged from implementation
3. **Risk Re-assessment** — Update risk levels based on what's been learned
4. **Dependency Chain Validation** — Ensure no circular or broken dependencies
5. **Coverage Gap Detection** — Find areas with no skills assigned

#### Calling Convention
When the user wants to check for additional skills:
```
"Check for additional skills needed for [product/feature]"
"What am I missing in my build plan?"
"Re-analyze risk for [specific component]"
"Generate skills for [newly discovered requirement]"
```

---

## Output Format

### 1. Executive Summary
```markdown
## Product Forge Analysis: [Product Name]
**Total Skills Required**: N
**Feasible**: X | **Conditional**: Y | **Infeasible**: Z | **Unknown**: W
**Risk Distribution**: 🟢 A | 🟡 B | 🔴 C | ⚫ D
**Critical Path**: [Longest dependency chain]
**Recommended Build Order**: [Phased approach]
```

### 2. Complete Skill Matrix (generated as table)
Columns: Skill Name | Dimension | Complexity | Feasibility | Risk | Dependencies | Effort | Notes

### 3. Risk Deep-Dives (for HIGH and CRITICAL items)
Detailed analysis per item with mitigation strategies.

### 4. Generated Skill Files
Individual SKILL.md files saved to `generated-skills/` directory.

### 5. Build Sequence
Recommended execution order based on dependencies, risk, and value delivery.

---

## Skill File Template

Generated skills follow this structure:

```markdown
---
name: [skill-name]
description: [What this skill addresses and when to trigger it]
risk_level: [HIGH | CRITICAL]
feasibility: [FEASIBLE | CONDITIONAL | INFEASIBLE]
parent_product: [Product name]
generated_by: product-forge-analyzer
---

# [Skill Name]

## Problem Statement
[Why this skill exists and what risk/infeasibility it addresses]

## Context
- **Dimension**: [Frontend/Backend/Infrastructure/etc.]
- **Complexity**: [1-10]
- **Dependencies**: [List]
- **Estimated Effort**: [Time]

## Recommended Approach
[Best-known implementation pattern]

### Implementation Steps
1. [Step 1]
2. [Step 2]
...

### Code Patterns / Examples
[Relevant code snippets, architecture diagrams, or config examples]

## Alternative Approaches
| Approach | Pros | Cons | When to Use |
|----------|------|------|-------------|
| [Alt 1]  | ...  | ...  | ...         |
| [Alt 2]  | ...  | ...  | ...         |

## Validation Criteria
- [ ] [Criterion 1]
- [ ] [Criterion 2]
...

## Failure Modes
| Failure | Detection | Impact | Recovery |
|---------|-----------|--------|----------|
| [Mode 1]| ...       | ...    | ...      |

## Mitigation Playbook
1. **Before Starting**: [Pre-checks]
2. **During Implementation**: [Monitoring]
3. **After Deployment**: [Validation]
4. **If It Fails**: [Rollback procedure]

## Go/No-Go Criteria
- **GO if**: [Conditions]
- **NO-GO if**: [Conditions]
- **PIVOT to**: [Alternative if no-go]

## Resources
- [Relevant docs, libraries, examples]
```

---

## Usage Examples

### Example 1: Full Product Analysis
```
User: "I'm building a voice-first real estate AI that handles property search,
       scheduling tours, and negotiating offers via phone calls."

PFA Response: [Complete decomposition with 40+ skills across all dimensions,
              risk matrix, and generated skill files for items like
              "real-time voice synthesis latency", "legal compliance for
              automated offer negotiation", etc.]
```

### Example 2: Iterative Discovery
```
User: "Check for additional skills — we just discovered we need MLS data integration"

PFA Response: [Delta analysis showing 5 new skills needed, updated risk matrix,
              new skill files for MLS API rate limiting, data freshness management,
              and listing photo CDN pipeline]
```

### Example 3: Risk Re-assessment
```
User: "Re-analyze risk — we decided to use Twilio instead of Telnyx"

PFA Response: [Updated risk scores, new vendor-specific skills,
              migration considerations]
```

---

## Important Notes

- **Assume production-ready quality** — Every generated skill file should be immediately actionable
- **Be honest about unknowns** — "I don't know" with a research recommendation beats false confidence
- **Prioritize the critical path** — Always surface what blocks everything else
- **Think in systems** — Skills don't exist in isolation; map the connections
- **Update, don't restart** — Iterative calls should build on previous analysis, not redo from scratch
- **Label quality levels** — If something is a rough estimate vs. a well-researched assessment, say so
