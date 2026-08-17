#!/usr/bin/env python3
"""
Product Forge Analyzer — Core Analysis Engine

Takes a product specification (as JSON or text) and produces:
1. Complete skill decomposition
2. Feasibility & risk assessment
3. Dependency graph
4. Build sequence recommendation
5. Generated skill files for high-risk/infeasible items

Usage:
  python3 analyze_product.py --spec <path_to_spec.json>
  python3 analyze_product.py --text "product description here"
  python3 analyze_product.py --spec <path> --delta  # Iterative mode
  python3 analyze_product.py --spec <path> --reassess "component_name"
"""

import json
import os
import sys
import argparse
from datetime import datetime
from pathlib import Path
from dataclasses import dataclass, field, asdict
from typing import Optional
from enum import Enum

# ─── Enums & Data Classes ──────────────────────────────────────────────

class Feasibility(Enum):
    FEASIBLE = "✅ FEASIBLE"
    CONDITIONAL = "⚠️ CONDITIONALLY FEASIBLE"
    INFEASIBLE = "🔴 INFEASIBLE"
    UNKNOWN = "❓ UNKNOWN"

class RiskLevel(Enum):
    LOW = "🟢 LOW"
    MEDIUM = "🟡 MEDIUM"
    HIGH = "🔴 HIGH"
    CRITICAL = "⚫ CRITICAL"

class Dimension(Enum):
    FRONTEND = "Frontend/UI"
    BACKEND = "Backend/API"
    INFRASTRUCTURE = "Infrastructure"
    DATA = "Data"
    INTEGRATIONS = "Integrations"
    AI_ML = "AI/ML"
    SECURITY = "Security"
    OPERATIONS = "Operations"
    BUSINESS_LOGIC = "Business Logic"
    CONTENT = "Content"

@dataclass
class RiskScores:
    technical_complexity: int = 1  # 1-5
    integration_risk: int = 1
    data_risk: int = 1
    security_risk: int = 1
    vendor_risk: int = 1
    scale_risk: int = 1
    timeline_risk: int = 1
    knowledge_risk: int = 1

    @property
    def total(self) -> int:
        return sum([
            self.technical_complexity, self.integration_risk,
            self.data_risk, self.security_risk, self.vendor_risk,
            self.scale_risk, self.timeline_risk, self.knowledge_risk
        ])

    @property
    def average(self) -> float:
        return self.total / 8

    @property
    def risk_level(self) -> RiskLevel:
        avg = self.average
        if avg <= 1.5:
            return RiskLevel.LOW
        elif avg <= 2.5:
            return RiskLevel.MEDIUM
        elif avg <= 3.5:
            return RiskLevel.HIGH
        else:
            return RiskLevel.CRITICAL

@dataclass
class Skill:
    name: str
    dimension: str
    description: str
    complexity: int  # 1-10
    feasibility: str
    risk_scores: dict
    risk_level: str
    dependencies: list = field(default_factory=list)
    estimated_effort: str = ""
    tooling: list = field(default_factory=list)
    notes: str = ""
    mitigation: str = ""
    alternatives: list = field(default_factory=list)
    failure_modes: list = field(default_factory=list)
    validation_criteria: list = field(default_factory=list)
    requires_skill_file: bool = False

@dataclass
class ProductAnalysis:
    product_name: str
    analyzed_at: str
    version: int = 1
    skills: list = field(default_factory=list)
    critical_path: list = field(default_factory=list)
    build_sequence: list = field(default_factory=list)
    summary: dict = field(default_factory=dict)


# ─── Analysis Engine ───────────────────────────────────────────────────

class ProductForgeAnalyzer:
    """Core analysis engine for product decomposition."""

    def __init__(self, output_dir: str = "generated-skills"):
        self.output_dir = Path(output_dir)
        self.output_dir.mkdir(parents=True, exist_ok=True)
        self.previous_analysis: Optional[ProductAnalysis] = None

    def load_previous(self, path: str):
        """Load previous analysis for delta comparison."""
        with open(path) as f:
            data = json.load(f)
        self.previous_analysis = data

    def analyze(self, spec: dict) -> ProductAnalysis:
        """Main analysis entry point."""
        product_name = spec.get("name", "Unnamed Product")

        analysis = ProductAnalysis(
            product_name=product_name,
            analyzed_at=datetime.now().isoformat(),
        )

        # Parse skills from spec
        if "skills" in spec:
            for skill_data in spec["skills"]:
                skill = self._build_skill(skill_data)
                analysis.skills.append(asdict(skill))

        # Compute summary
        analysis.summary = self._compute_summary(analysis.skills)

        # Determine build sequence
        analysis.build_sequence = self._compute_build_sequence(analysis.skills)

        # Identify critical path
        analysis.critical_path = self._compute_critical_path(analysis.skills)

        # Generate skill files for high-risk items
        high_risk_skills = [
            s for s in analysis.skills
            if s.get("requires_skill_file", False)
        ]
        for skill in high_risk_skills:
            self._generate_skill_file(skill, product_name)

        return analysis

    def delta_analysis(self, new_spec: dict) -> dict:
        """Compare new spec against previous analysis."""
        if not self.previous_analysis:
            return {"error": "No previous analysis loaded. Run full analysis first."}

        new_analysis = self.analyze(new_spec)
        prev_names = {s["name"] for s in self.previous_analysis.get("skills", [])}
        new_names = {s["name"] for s in new_analysis.skills}

        return {
            "added_skills": list(new_names - prev_names),
            "removed_skills": list(prev_names - new_names),
            "unchanged_skills": list(prev_names & new_names),
            "new_analysis": asdict(new_analysis) if hasattr(new_analysis, '__dataclass_fields__') else new_analysis.__dict__,
            "risk_changes": self._compute_risk_delta(
                self.previous_analysis.get("skills", []),
                new_analysis.skills
            )
        }

    def _build_skill(self, data: dict) -> Skill:
        """Build a Skill object from raw data."""
        risk_scores = RiskScores(**data.get("risk_scores", {}))

        feasibility = data.get("feasibility", "FEASIBLE")
        risk_level = risk_scores.risk_level.value

        requires_file = (
            risk_scores.risk_level in [RiskLevel.HIGH, RiskLevel.CRITICAL]
            or feasibility in ["INFEASIBLE", "CONDITIONAL"]
        )

        return Skill(
            name=data.get("name", "Unnamed"),
            dimension=data.get("dimension", "Unknown"),
            description=data.get("description", ""),
            complexity=data.get("complexity", 5),
            feasibility=feasibility,
            risk_scores=asdict(risk_scores),
            risk_level=risk_level,
            dependencies=data.get("dependencies", []),
            estimated_effort=data.get("estimated_effort", "Unknown"),
            tooling=data.get("tooling", []),
            notes=data.get("notes", ""),
            mitigation=data.get("mitigation", ""),
            alternatives=data.get("alternatives", []),
            failure_modes=data.get("failure_modes", []),
            validation_criteria=data.get("validation_criteria", []),
            requires_skill_file=requires_file,
        )

    def _compute_summary(self, skills: list) -> dict:
        """Compute summary statistics."""
        total = len(skills)
        feasibility_counts = {}
        risk_counts = {}

        for s in skills:
            f = s.get("feasibility", "UNKNOWN")
            r = s.get("risk_level", "UNKNOWN")
            feasibility_counts[f] = feasibility_counts.get(f, 0) + 1
            risk_counts[r] = risk_counts.get(r, 0) + 1

        return {
            "total_skills": total,
            "feasibility_distribution": feasibility_counts,
            "risk_distribution": risk_counts,
            "skills_requiring_files": sum(1 for s in skills if s.get("requires_skill_file")),
            "average_complexity": round(
                sum(s.get("complexity", 5) for s in skills) / max(total, 1), 1
            ),
        }

    def _compute_build_sequence(self, skills: list) -> list:
        """Topological sort based on dependencies."""
        # Build adjacency
        skill_map = {s["name"]: s for s in skills}
        visited = set()
        order = []

        def dfs(name):
            if name in visited:
                return
            visited.add(name)
            skill = skill_map.get(name, {})
            for dep in skill.get("dependencies", []):
                if dep in skill_map:
                    dfs(dep)
            order.append(name)

        for s in skills:
            dfs(s["name"])

        return order

    def _compute_critical_path(self, skills: list) -> list:
        """Find the longest dependency chain."""
        skill_map = {s["name"]: s for s in skills}
        memo = {}

        def longest_from(name):
            if name in memo:
                return memo[name]
            skill = skill_map.get(name, {})
            deps = skill.get("dependencies", [])
            if not deps:
                memo[name] = [name]
                return [name]
            longest = []
            for dep in deps:
                if dep in skill_map:
                    path = longest_from(dep)
                    if len(path) > len(longest):
                        longest = path
            result = longest + [name]
            memo[name] = result
            return result

        all_paths = [longest_from(s["name"]) for s in skills]
        return max(all_paths, key=len) if all_paths else []

    def _compute_risk_delta(self, old_skills: list, new_skills: list) -> list:
        """Compute risk level changes between analyses."""
        old_map = {s["name"]: s.get("risk_level") for s in old_skills}
        changes = []
        for s in new_skills:
            name = s["name"]
            if name in old_map and old_map[name] != s.get("risk_level"):
                changes.append({
                    "skill": name,
                    "old_risk": old_map[name],
                    "new_risk": s.get("risk_level"),
                })
        return changes

    def _generate_skill_file(self, skill: dict, product_name: str):
        """Generate a SKILL.md file for a high-risk/infeasible skill."""
        slug = skill["name"].lower().replace(" ", "-").replace("/", "-")
        filepath = self.output_dir / f"{slug}.skill.md"

        content = SKILL_FILE_TEMPLATE.format(
            name=slug,
            display_name=skill["name"],
            description=skill.get("description", ""),
            risk_level=skill.get("risk_level", "HIGH"),
            feasibility=skill.get("feasibility", "CONDITIONAL"),
            product_name=product_name,
            dimension=skill.get("dimension", "Unknown"),
            complexity=skill.get("complexity", 5),
            dependencies=", ".join(skill.get("dependencies", [])) or "None",
            effort=skill.get("estimated_effort", "TBD"),
            tooling=", ".join(skill.get("tooling", [])) or "None specified",
            notes=skill.get("notes", "No additional notes."),
            mitigation=skill.get("mitigation", "No mitigation strategy defined yet."),
            alternatives=_format_alternatives(skill.get("alternatives", [])),
            failure_modes=_format_failure_modes(skill.get("failure_modes", [])),
            validation_criteria=_format_validation(skill.get("validation_criteria", [])),
        )

        filepath.write_text(content)
        print(f"  → Generated: {filepath}")


# ─── Templates ─────────────────────────────────────────────────────────

SKILL_FILE_TEMPLATE = """---
name: {name}
description: "{description}"
risk_level: {risk_level}
feasibility: {feasibility}
parent_product: {product_name}
generated_by: product-forge-analyzer
generated_at: """ + datetime.now().isoformat() + """
---

# {display_name}

## Problem Statement
{description}

This skill was auto-generated because it was classified as **{risk_level}** risk
with **{feasibility}** feasibility during product decomposition.

## Context
- **Dimension**: {dimension}
- **Complexity**: {complexity}/10
- **Dependencies**: {dependencies}
- **Estimated Effort**: {effort}
- **Tooling**: {tooling}

## Recommended Approach
{notes}

### Implementation Steps
1. Validate all prerequisites and dependencies are met
2. Set up isolated development/testing environment
3. Implement minimum viable version with instrumentation
4. Run validation criteria checks
5. Load test / stress test if applicable
6. Document failure modes encountered
7. Deploy with feature flag / canary release

## Alternative Approaches
{alternatives}

## Validation Criteria
{validation_criteria}

## Failure Modes
{failure_modes}

## Mitigation Playbook
{mitigation}

### Standard Risk Protocol
1. **Before Starting**: Verify all dependencies. Set up monitoring. Define rollback procedure.
2. **During Implementation**: Commit frequently. Test at each step. Log decisions and assumptions.
3. **After Deployment**: Monitor for 24-72 hours. Check error rates. Validate with real data.
4. **If It Fails**: Execute rollback. Document what went wrong. Reassess approach.

## Go/No-Go Criteria
- **GO if**: Dependencies are met, team has required knowledge, timeline allows for iteration
- **NO-GO if**: Critical dependency is unavailable, risk score exceeds threshold, no fallback exists
- **PIVOT to**: See Alternative Approaches above
"""


def _format_alternatives(alternatives: list) -> str:
    if not alternatives:
        return "| Approach | Pros | Cons | When to Use |\n|----------|------|------|-------------|\n| *No alternatives documented yet* | — | — | — |"
    rows = ["| Approach | Pros | Cons | When to Use |", "|----------|------|------|-------------|"]
    for alt in alternatives:
        if isinstance(alt, dict):
            rows.append(f"| {alt.get('name', '—')} | {alt.get('pros', '—')} | {alt.get('cons', '—')} | {alt.get('when', '—')} |")
        else:
            rows.append(f"| {alt} | — | — | — |")
    return "\n".join(rows)


def _format_failure_modes(modes: list) -> str:
    if not modes:
        return "| Failure | Detection | Impact | Recovery |\n|---------|-----------|--------|----------|\n| *No failure modes documented yet* | — | — | — |"
    rows = ["| Failure | Detection | Impact | Recovery |", "|---------|-----------|--------|----------|"]
    for mode in modes:
        if isinstance(mode, dict):
            rows.append(f"| {mode.get('failure', '—')} | {mode.get('detection', '—')} | {mode.get('impact', '—')} | {mode.get('recovery', '—')} |")
        else:
            rows.append(f"| {mode} | — | — | — |")
    return "\n".join(rows)


def _format_validation(criteria: list) -> str:
    if not criteria:
        return "- [ ] *No validation criteria defined yet*"
    return "\n".join(f"- [ ] {c}" for c in criteria)


# ─── CLI ───────────────────────────────────────────────────────────────

def main():
    parser = argparse.ArgumentParser(description="Product Forge Analyzer")
    parser.add_argument("--spec", help="Path to product spec JSON file")
    parser.add_argument("--text", help="Product description as text")
    parser.add_argument("--output", default="analysis_output.json", help="Output file path")
    parser.add_argument("--skills-dir", default="generated-skills", help="Generated skills directory")
    parser.add_argument("--delta", help="Path to previous analysis for delta comparison")
    parser.add_argument("--reassess", help="Specific component to re-assess")

    args = parser.parse_args()
    analyzer = ProductForgeAnalyzer(output_dir=args.skills_dir)

    if args.delta:
        analyzer.load_previous(args.delta)

    if args.spec:
        with open(args.spec) as f:
            spec = json.load(f)
    elif args.text:
        # Minimal spec from text — in practice, Claude fills this in
        spec = {"name": "Product", "description": args.text, "skills": []}
    else:
        print("Error: Provide --spec or --text")
        sys.exit(1)

    if args.delta and analyzer.previous_analysis:
        result = analyzer.delta_analysis(spec)
    else:
        analysis = analyzer.analyze(spec)
        result = analysis.__dict__

    # Write output
    output_path = Path(args.output)
    with open(output_path, "w") as f:
        json.dump(result, f, indent=2, default=str)

    print(f"\n✅ Analysis complete → {output_path}")
    print(f"   Skills analyzed: {result.get('summary', {}).get('total_skills', 0)}")
    print(f"   Files generated: {result.get('summary', {}).get('skills_requiring_files', 0)}")


if __name__ == "__main__":
    main()
