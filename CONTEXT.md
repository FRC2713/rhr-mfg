# RHR Manufacturing

A multi-tenant manufacturing management tool for FRC robotics teams. Each team manages their own kanban board, equipment, and processes in isolation.

## Language

**Team**:
An FRC robotics team that uses the app as an organizational unit. All data (kanban cards, equipment, processes) is scoped to a Team. Identified externally by its FRC Team Number, which is permanent and immutable after creation — it is the stable key used to integrate with external FRC services (The Blue Alliance, FRC API).
_Avoid_: Organization, workspace, account

**FRC Team Number**:
The official integer identifier assigned to a real-world FRC team. Permanent and unique — no two Teams share one. Used as the external identity anchor for third-party integrations.
_Avoid_: Team ID (that's the internal UUID), team code

**Member**:
Any user who belongs to a Team.
_Avoid_: User (too generic), participant

**Owner**:
The Member who created a Team. Exactly one Owner per Team. Controls team settings, membership, and the invite code.
_Avoid_: Admin, creator

**Invite Code**:
A short alphanumeric secret that allows a new user to join a Team. Expires 24 hours after it was last generated. A new user who tries to join with an expired code sees an error and must ask the Owner for a fresh one. The Owner explicitly regenerates it via team settings.
_Avoid_: Join code, access code

**Onboarding**:
The flow a user goes through after first authenticating, before they can access the app. They must either create a Team (becoming its Owner) or join one with an Invite Code.
_Avoid_: Setup, registration

## Relationships

- A **Team** has exactly one **Owner**
- A **Team** has one or more **Members** (Owner is also a Member)
- A **Member** belongs to exactly one **Team** at a time
- A **Team** has one active **Invite Code** at any time; it expires 24 hours after last generation; when expired the Owner sees a blank state with a Regenerate button (not the expired code)
- A **Member** can voluntarily leave a Team (with confirmation); they are returned to Onboarding
- Only the **Owner** can remove another Member
- The **Owner** cannot leave without first transferring ownership to another Member
- Kanban cards assigned to a removed or departed Member are left as-is; assignment history is preserved

## Example dialogue

> **Dev:** "If I remove a Member, can they get back in?"
> **Domain expert:** "Only if the Owner shares a fresh Invite Code with them — the old one either expired or the Owner can regenerate it to cut them off."

> **Dev:** "What if the Invite Code expires while someone is mid-onboarding?"
> **Domain expert:** "They get an error. The Owner needs to regenerate and share again."

## Flagged ambiguities

- "user" is used loosely in the codebase to mean both a Member and an unauthenticated person — resolved: **Member** refers to authenticated users who belong to a Team; generic "user" is only appropriate before Onboarding is complete.
