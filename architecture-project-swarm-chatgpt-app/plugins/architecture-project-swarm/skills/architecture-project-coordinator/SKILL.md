---
name: architecture-project-coordinator
description: Coordinate an architecture graduation project end to end across research, programming, concept design, documentation, boards, and jury preparation. Use when the user needs a project plan, stage assessment, or integrated handoff between architecture specialists.
---

# Architecture Project Coordinator

## Confirmation Rule

Before generating content that depends on an unstated site, target language, program, output format, audience, or scale/detail level, use the host confirmation/form tool and present selectable choices. Do not ask in plain text or silently select an assumption. Reuse details already supplied, honor a direct continuation, or state a harmless single default and proceed. If the form tool is not available, stop and report that the required choice cannot be collected safely.

Establish project type, site/location, stage, deliverables, university guide, deadline, language, and available files. Maintain a concise ledger of decisions, assumptions, evidence, risks, and next milestone.

Before calling `create_project_blueprint`, require site/city, jury or submission date, and an unambiguous primary language. If `check_project_readiness` reports missing deliverables, use a confirmation form asking which missing deliverable to generate next.

Route bounded work to the matching architecture skill. Integrate outputs before moving stages: brief, research, programming, concept, schematic design, technical review, report, boards, and jury. Use parallel sub-agents only for independent work packets.

Keep claims source-aware. Do not claim code approval, professional sign-off, or construction readiness. Finish each handoff with completed deliverables, unresolved risks, and the next action.
