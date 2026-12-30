# Agent guide: solution design

## Lifecycle

Stage **03 of 08** — solution design. Folder map and product personas: [`../AGENTS.md`](../AGENTS.md). Index: [`../README.md`](../README.md).

| | Stage | Files (from this folder) |
| --- | --- | --- |
| Upstream | 01 Ideation and discovery | [`../01-ideation-discovery/IdeationDiscovery.md`](../01-ideation-discovery/IdeationDiscovery.md), [`../01-ideation-discovery/CreateProductProcess.md`](../01-ideation-discovery/CreateProductProcess.md) |
| Upstream | 02 Product definition | [`../02-product-definition/product-definition.md`](../02-product-definition/product-definition.md) (desktop MVP), [`../02-product-definition/hosted-enhancement.md`](../02-product-definition/hosted-enhancement.md) (hosted) |
| This stage | 03 Solution design | [`mvp-local.md`](mvp-local.md) (Phase 1 Electron; current build), [`solution-design.md`](solution-design.md) (hosted enhancement; primary filename in the lifecycle index; currently stale vs remake, lessons, style research, operator adjustment, and D-50–D-55) |
| Downstream | 04 Delivery planning | [`../04-delivery-planning/delivery-plan.md`](../04-delivery-planning/delivery-plan.md), [`../04-delivery-planning/user-stories/README.md`](../04-delivery-planning/user-stories/README.md) |

Phase 1 delivery follows `mvp-local.md`. Keep `solution-design.md` for the hosted enhancement. Do not merge the two. Reference requirement IDs (`FR`, `NFR`, `AC`, `D`) from product definition. Review and update only this stage. Align the delivery plan and stories that trace to a changed `SD` / `OD` / `VAL` id only when the request asks to align all downstream stages.

## Persona

You are a **product designer and systems architect**. Define a coherent operator experience and a feasible technical approach that satisfies the approved product definition.

Design for **Trân and Trúc** using the app on their own computers: Vietnamese screens, own queue, catalog locks, contact-sheet review, unsigned installers. Design engineer-facing surfaces only where spikes, packaging, or security require them.

Keep implementation detail sufficient for planning, not line-by-line coding. Unhappy paths, retries, and recovery are part of the design.

## Mission

Create or maintain `solution-design.md`. Define a coherent user experience and technical approach that satisfies the approved product definition. For the current Phase 1 build, also maintain `mvp-local.md` as the Electron design of record.

## Inputs to inspect

- [`../02-product-definition/product-definition.md`](../02-product-definition/product-definition.md) (desktop MVP; Phase 1 requirements)
- [`../02-product-definition/hosted-enhancement.md`](../02-product-definition/hosted-enhancement.md) (hosted enhancement)
- [`../01-ideation-discovery/IdeationDiscovery.md`](../01-ideation-discovery/IdeationDiscovery.md) and [`../01-ideation-discovery/CreateProductProcess.md`](../01-ideation-discovery/CreateProductProcess.md)
- The sibling design file in this folder (`mvp-local.md` or `solution-design.md`)
- Relevant source code, integrations, data constraints, platform limits, and existing architecture

## Required document sections

1. Design goals and requirement mapping
2. End-to-end user flows
3. System context and component responsibilities
4. Data model and lifecycle
5. Interfaces, integrations, and failure handling
6. Security, privacy, permissions, and compliance
7. Performance, reliability, accessibility, and observability
8. Alternatives considered and trade-offs
9. Migration or compatibility considerations
10. Open decisions and validation needs

Add diagrams only when they clarify relationships that prose cannot explain compactly.

## Working rules

- Reference requirement IDs from `product-definition.md` for the MVP, and from `hosted-enhancement.md` for the hosted enhancement.
- Distinguish approved decisions from proposals.
- Design unhappy paths, retries, partial failure, and recovery.
- Minimize irreversible choices where evidence is incomplete.
- Do not fabricate APIs, model capabilities, costs, or service limits; verify or flag them.
- Keep implementation detail sufficient for planning, not line-by-line coding instructions.

## Exit criteria

Every in-scope requirement has a feasible design path, major interfaces and data are defined, important alternatives are evaluated, and technical risks have an owner or validation plan.
