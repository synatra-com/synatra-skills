# Teams and team experiences

Workspace teams are the org-structure teams an admin manages under Settings → Teams.
They are not Microsoft Teams chats (that is the `synatra-teams` skill). A team
experience is what that team's members see when they open Synatra.

Every operation here needs the same team-management permission the Teams and Team
experiences settings screens need. If the credential lacks it, stop and tell the admin;
do not look for another route.

## Teams

- **Rate limits.** Team writes are rate limited per workspace. On a rate-limit refusal,
  wait for the time it gives, then retry; do not loop.
- **List first.** Team names are unique in a workspace; reuse or rename an existing
  team instead of creating a near-duplicate.
- **Create** takes a stable `clientOperationId` (for example
  `team:<workspace-slug>:<team-name-slug>`); reuse it on retry. A team can be created
  under an existing parent team; moving a team to another parent stays in the app.
- **Deactivate vs delete.** Setting a team inactive keeps it and its history. Delete
  is refused while anything still references the team (child teams, active members,
  records owned by the team, assignment profiles, dashboards, a team experience, email
  sharing grants); the error names what is in the way. Treat delete as destructive and
  ask separately.
- **Members.** Add one user with `userId`, or several (up to 100) with `userIds`. Use
  `synatra-directory` to resolve names to user ids. Only active members of this
  workspace can be added; any other id — mistyped, unknown, or someone outside the
  workspace — gets the same "not an active member" refusal. A single add refuses
  someone already on the team; a bulk add skips them and lists any per-user failures
  in `errors` — report those, do not retry blindly. A user can belong to a limited
  number of active teams.
- Removing someone from a team does not remove them from the workspace.

## What a team experience controls

When a member belongs to several teams, the team with the highest **experience
priority** decides their experience. For that team you can set:

- **Areas** — which product areas (home, marketing, sales, operations, finance) are
  enabled, and which one members land in.
- **Labels** — the team's own singular/plural names for records (for example "Client"
  instead of "Company"). The response shows the workspace's base labels alongside.
- **Appearance** and **home hero** — accent, theme mode, heading and subtitle.
- **Landing route**, **hidden navigation items** and **mobile quick links** (up to 8).
- **Navigation** — the sidebar overlay: hide, rename, re-icon, reorder and group items.

A section left empty (`null` or `[]`) inherits the workspace default. The team's
dashboard is configured through the dashboards operations, not here.

## The revision round-trip

Navigation is the one section two people can easily overwrite for each other, so the
two writes that change it are guarded: a navigation update, and a section reset that
includes the navigation.

1. Read the team experience. Note `config.overlayRevision`.
2. Send that value unchanged as `expectedOverlayRevision` on the navigation update, or
   on a reset whose sections include the navigation. Both are refused without it.
3. A conflict means someone changed the navigation after you read it. Read again,
   re-apply the intended change to the new state, show the admin the difference if it
   matters, and retry with the new revision. Never retry with a guessed number.

Nothing else is guarded. Changing or resetting other sections neither needs the
revision nor changes it, and there is no conflict check on them: re-read just before
you write so you do not overwrite a change made moments earlier. A navigation update
that leaves the navigation as it was does not conflict and does not bump the revision.

Every write returns the full, current team experience, including the revision.

## Safety notes

- A team experience applies to every member of the team immediately. Confirm the team,
  the section and the new value before writing, and prefer changing one section at a
  time.
- Resetting sections returns them to the workspace default; name the sections you are
  resetting and ask first.
- Replacing navigation replaces the whole overlay. Start from the overlay you read and
  change only what was asked; send `null` only when the admin wants the default sidebar
  back.
- Priority changes can move members onto a different team's experience. Check which
  teams your change outranks before raising a priority.
