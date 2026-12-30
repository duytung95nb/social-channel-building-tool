# Launch plan — Phase 1 Electron desktop MVP

Status: **Not ready to launch** (2026-12-30). Stage 07 exit is not met. Validation is **no-go** for the MS-1 gate, and R1 stays no-go. This draft records the intended rollout. It does not invent readiness, metrics, or a ship date.

Sources: [`validation-report.md`](../06-validation/validation-report.md) (MS-1 draft, no-go), [`delivery-plan.md`](../04-delivery-planning/delivery-plan.md) (R1, unsigned installers, updater), [`mvp-local.md`](../03-solution-design/mvp-local.md) (packaging, update feed, identity, D-45–D-55), [`macos-install-guide.md`](macos-install-guide.md), [`product-definition.md`](../02-product-definition/product-definition.md) (desktop MVP).

**Wording alignment (2026-12-30):** Language follows the product-definition wording review. Role name **operator** stays. Production ends at the finished-asset folder.

## 1. Launch objective and scope

R1 is desktop release `v1.0.0`: unsigned macOS Apple silicon, Windows x64, and Windows ARM64 installers on a public GitHub Release, with the source for that version. R1 is the local carousel studio, including carousel remake, visual-style research from downloaded posts the operator attaches, operator-managed criteria and lessons, remake topic fill from a carousel style-prompt write, and approval mode as the default run (D-36, D-45–D-49). R1 also includes D-50 default criterion explanations, D-51 story-assigned brand placement, D-52 packaged-good catalog locks, D-53 remake with no rights-confirmation step, D-54 remake source from another channel, and D-55 uncapped style-research runs. The hosted enhancement is out of this launch.

R1 has not been built. Draft release `v0.0.0` exists and is not a published release.

## 2. Audience and rollout strategy

Audience: Trân and Trúc, each on their own computer. There is no hosted service and no Google sign-in in Phase 1.

Rollout is a GitHub Release the operators install themselves. Internal `0.x` builds go to engineering test machines first. An optional operator pilot after MS-4 or MS-5 is DP-04 and is not decided.

## 3. Preconditions and launch checklist

Launch stays blocked until all of these are true:

1. Validation recommends go or conditional go for R1. Current recommendation: **no-go**.
2. The local portions of AC-01–AC-14, AC-25, and AC-27–AC-32 pass on isolated profiles on both systems.
3. VAL-03, VAL-04, VAL-06, VAL-10, VAL-11, VAL-12, VAL-13, VAL-14, VAL-15, VAL-16, and VAL-17 have recorded evidence. VAL-17 has not run.
4. OD-14–OD-23, OD-28, and OD-29 are resolved. OD-30 is resolved as SD-35.
5. `implementation-notes.md` records the implemented R1 scope. Style research, remake, lessons, and generation have not started.
6. Vietnamese launch and update guides are on the release page. The macOS guide exists. A Windows SmartScreen guide is still a delivery item (US-36).
7. DP-07 says ship. DP-05 has no engineering owner.

Conditional-go items from validation: none yet, because the current recommendation is no-go.

## 4. Deployment or release procedure

Not executable yet. Intended procedure, from the delivery plan and `mvp-local.md`:

1. CI builds the three unsigned installers and attaches them, with the source, to a GitHub Release of this public repository (SD-27).
2. The operator downloads the installer for their system.
3. macOS: follow [`macos-install-guide.md`](macos-install-guide.md) for Gatekeeper and the Keychain prompt after an update.
4. Windows: follow the SmartScreen steps once US-36 publishes them (**Thông tin thêm** → **Vẫn chạy**).
5. First launch: display name, finished-asset folder check, then manual entry of the studio Anthropic and OpenAI API keys.

## 5. Data migration and compatibility steps

Each computer starts empty. There is no import in Phase 1. An update replaces the app and leaves the user-data folder in place. A later hosted import is out of this launch.

## 6. Monitoring, alerts, and success thresholds

Phase 1 has no hosted monitoring. Support evidence is the **Nhật ký lỗi** view and the logs folder. Success after a real launch would be read against M7, M8, M10, M11, M14, M15, M16, M18, and M19. Those metrics are not measured here.

## 7. Support, communication, and ownership

| Role | Owner | Launch duty |
| --- | --- | --- |
| Product owner | Repository owner (assumption) | DP-07 ship decision |
| Engineering | Unassigned | Build, spikes, security pass |
| Operators | Trân, Trúc | Install, keys, acceptance |
| Studio account owner | Unnamed | Spend limits and key rotation |

No launch communication has been sent. No launch date is set.

## 8. Rollback triggers and procedure

Intended rollback: reinstall the previous installer. That works without data loss only when the schema did not change or a migration backup is restored (delivery-plan DP-06, still a proposal). Stop the launch if an installer fails to open, keys cannot be stored, or the finished-asset folder cannot be written.

## 9. Launch timeline

No timeline. MS-1 gate is open. R1 is not built. VAL-17 has not run.

## 10. Post-launch review schedule

Schedule a review after a real R1 launch. Until then, the next review is the MS-1 installer evidence and US-06 operator VAL-04 judgement.

## Stage exit

**Stage 07 exit not met.** Preconditions, owners, monitoring, and rollback are recorded as intended work. Validation is no-go. R1 is not ready.

Next owner: engineering for remaining spikes and the MS-1 installer gate; product owner for DP-05 and DP-07.
