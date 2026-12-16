# PRD — Audience Design

## Overview

**Product:** Audience Design
**What it does:** Frontend/UX prototype for QuestionPro Audience — create and manage Specialized sample, B2B, and Instant answers projects, including organization-level panel pricing defaults.
**Primary users:** UX, Uber admins, Admins, Primary user

## Key Entities

- **Organization** — QuestionPro org with Audience panel settings
- **Specialized sample** — Panel projects with demographic targeting and vendor fulfillment
- **B2B** — Business-to-business project requirements with account-level Base CPI and Margin
- **Instant answers** — Lightweight surveys without demographic targeting
- **Pricing model** — How Selling/Buying CPI is determined for Specialized sample
- **Approval request** — Draft pricing changes submitted by Admin, awaiting Uber admin approval
- **Credit log entry** — Immutable ledger row for an Audience credit deduction, refund, purchase/grant, or adjustment

## Primary User Actions

- create projects
- launch surveys
- monitor project status
- post survey launch actions
- configure organization panel settings
- manage organization access and member permissions
- submit pricing changes for approval (Admin)
- approve or reject pricing changes (Uber admin)
- review credit logs

---

## Screens & Flows

### Home

**URL:** `/home`
**Nav label:** Home (top of sidebar)
**Page heading:** Audience

Home has two states:

#### Empty state (no projects yet)
**Purpose:** First-time choice screen before any project exists — pick Audience or Synthetic Data.
**Visibility:** Only when the account has **no created projects**.
**Layout:** Two product cards (Specialized sample / Instant answers / Explore Synthetic Data).

#### Dashboard (has projects)
**Purpose:** Unified landing with entry points, recent projects, and a combined projects feed.
**Visibility:** When the account has **any created projects** (seed mock list counts in the prototype).
**Layout:**
- Page header: *Your research hub — real respondents & synthetic data in one place*
- Two entry cards: **Audience** (+ Create project, active projects chip) and **Synthetic Data** (Explore Synthetic, datasets chip)
- **Recent Projects** row of quick-access cards
- Tabs: **Audience · Real Responses** | **Synthetic Data** with a projects table (Solution, Project name, Status, Progress, Completes, Total cost, Last active)
- Footer with credit balance

**Demo:** Force empty chooser with `sessionStorage.setItem('audience-empty-home','1')` then reload `/home`.

### Specialized sample

**URL:** `/projects`
**Nav label:** Specialized sample (Audience group in sidebar)
**Page heading:** Specialized sample
**Purpose:** List and manage Specialized sample projects (formerly labeled Projects).
**Layout:** Page header with **Create project**. Toolbar: **Search**, **Project type** filter, **Date** picker. Projects table columns: **Type** (icon), Project name, Status, Progress, Completes, Average CPI, Actual Cost, Total Cost, and row actions. **Type** sits immediately after the row checkbox. Icons: person for **Self service platform**, support agent for **Managed Audience**. Hovering the icon shows the type name.

**Project type** distinguishes who launched the project:
- **Self service platform** — created and launched by the user on Specialized sample.
- **Managed Audience** — launched by an Audience PM when a Mamba ticket moves to Live. These projects appear on the client account’s Specialized sample list.

Filters: **Project type** (All / Self service platform / Managed Audience), **Date** (created-date range), and **Search** (project name or project ID). Combining filters is AND.

When an Audience PM moves a Mamba ticket to Live, the platform creates a Specialized sample project on the client account as **Managed Audience**.

**Managed Audience detail:** Overview does not show **Launch criteria & audience configuration**. That section is for Self service platform projects only.

### Credit Logs

**Source:** [Scope Document — Audience Credit Logs](https://docs.google.com/document/d/1a88P8D3K_P-BeTzINrCR8BTqjRYK32SfzK_nkGKq50A/edit)
**URL:** `/credit-logs`
**Nav label:** Credit Logs (Audience group in sidebar)
**Page heading:** Credit Logs
**Purpose:** Review every credit movement on the account — deductions and refunds — for **Managed Audience** and **Self-service** projects, with org-level user → project → credit attribution.
**Layout:** Page header with **Export CSV**. Summary cards: **Current balance**, **Credits used**, **Credits refunded**. Toolbar: **Search**, **User**, **Project type**, **Entry type**, **Date**. Ledger table, then entry detail drawer.

**Ledger columns:** Time (date and time), Entry type, Project ID, Project type (icon), Amount, Comment.

**Entry types:** Credited, Debited, Adjustment. Purchase/Grant and refunds show as **Credited**; deductions show as **Debited**.
**Project types:** Icon only — person for **Self-service**, support agent for **Managed Audience**. Hover shows the type name. Rows with no project show an em dash.
**Status:** Posted, Pending, Reversed.
**Filters (AND):** Date range, user, project, project type, entry type, and search by project name or ID.

**Actions:** **Export CSV** downloads the filtered ledger. Opening a row shows the entry drawer with project link, reason, and project credit summary (credits deducted, credits refunded, net credits consumed). Empty state when no movements match.

**Prototype decisions:** One org-shared wallet. The page is the org-admin ledger (all users). Credits display in account currency. Purchase/Grant events are in the same list. Refund sources in MVP: undelivered completes, reconciliation credit, unused reserved credits.

### Organization panel settings

**URL:** `/admin/panel-settings`
**Nav label:** Panel settings (sidebar footer, above Admin and Settings)
**Purpose:** Configure organization-level pricing, vendor, and integration defaults for Audience projects.
**Layout:** Full-width content header bar (same pattern as Projects): left-aligned **Panel settings** title; top-right WickUI actions — **Reset** / **Cancel** (`variant="secondary"`), **Submit for approval** or **Save changes** (`variant="primary"`), **Reject request** (`variant="outline"` `color="error"`). Use WuButton `loading` for in-progress states. Compact **Demo role** selector sits inline next to the page title. Dropdowns are sized to their longest option. All UI labels use **sentence case**.
**Data shown:**
- **Search organization** (Admin and Uber admin).
- **Admin home:** Search, then **Organization detail** for the AM’s own account.
- **Uber admin home:** **Pending requests** table first, then Search, then **Organization detail** for the Uber admin’s own account.
- **Other org / View request:** Full org Panel settings with proposed draft values, comment/docs, and Request log.
- **Organization detail** table (Users-style): Org ID, Org name, User email, License, Account manager.
- **Settings tabs (in order):** Specialized sample → **B2B** → Instant answers → **Multi-source launch** → **Notifications**.
**Actions:** Search by Organization ID (both roles), Submit for approval (Admin), View request / Approve from inbox (Uber admin), Save changes / Reject request with required reason (Uber admin on a pending request).

#### Access & approval

| Role | Edit pricing fields | Change pricing model | Persist changes |
|------|---------------------|----------------------|-----------------|
| **Admin** | Yes | Yes (Specialized sample only) | **Submit for approval** — sends draft to Uber admin; not live until approved |
| **Uber admin** | Yes (on View request or own org) | No | **Approve** from inbox or detail (**Save changes**); **Reject request** on detail (reason required) |

- Admins start with **Search organization**, then see their own account’s panel settings.
- Uber admins see **Pending requests** at the top, then **Search organization**, then their own account’s panel settings.
- **View request** opens the full organization Panel settings with all changes proposed by the Account manager applied in the form. **Back to organization detail** returns to the home layout.
- Before Submit for approval, Admins may optionally add a **Comment** and upload **supporting documents**. Both are optional and shown to the Uber admin on the pending request and in the inbox Comment column.
- While a request is pending, Admins cannot edit further until it is approved or rejected.
- Uber admins can adjust field values on a pending request before approving.
- Rejecting a request requires a **Reason** from the business owner (Uber admin). That reason is stored on the **Request log** so Admins can see why it was rejected.
- The **Request log** shows every request with Account manager, Date, Pricing model, Status (Pending / Approved / Rejected), and Reason (for rejections).
- Approval drafts include **Specialized sample**, **B2B**, **Instant answers**, and **Multi-source launch** settings together.

#### Specialized sample — Pricing models

Admin selects pricing model via **dropdown**. **Default variable** and **Vendor** appear for every model.

| Mode | Fields | Behavior |
|------|--------|----------|
| **Fixed price** | Selling CPI, Buying CPI, IR (%), Margin (%) | Fixed buy/sell rates apply up to the defined IR. Margin is applied when study IR is below the defined IR. Default Buying CPI is $0.50. Default Margin is 70%. |
| **Margin based** | Base CPI, Margin (%) | Selling CPI = Vendor CPI × (1 + Margin %). If the result is below Base CPI, Base CPI is used. Default Margin is 70%. |
| **Rate card** | IR × LOI WuTable — Selling CPI editable | Default grid from vendor Buying CPI table; Selling floored at $1.50; Buying derived at 150% markup (system-calculated, not shown in grid). |
| **Override pricing** | Base CPI, Margin (%) | At project time the user enters a Selling CPI that cannot be less than Base CPI. Buying CPI is calculated as Selling CPI ÷ (1 + Margin %). Default Margin is 70%. |

#### B2B

Second settings tab (after Specialized sample). Account-level pricing for B2B project requirements.

| Field | Behavior |
|-------|----------|
| **Base CPI** | Minimum / floor Selling CPI for B2B requirements on this account. Default is $5.00. |
| **Margin (%)** | Margin applied for B2B pricing on this account. Default is 70%. |

Pricing preview: Selling CPI = Base CPI × (1 + Margin %). Admins and Uber admins edit these fields under the same approval rules as other panel settings.

#### Instant answers

Third settings tab. Fields: Selling CPI, Default variable. Always uses the platform default panel vendor (no vendor selector).

#### Multi-source launch

Fourth settings tab. Account managers configure multi-source launch capability for the organization.

| Field | Behavior |
|------|----------|
| **Launch with community** | WuToggle. When on, the account can launch Audience projects using community as an additional sample source. Default is off. |

Edits follow the same Admin submit-for-approval / Uber admin approve-or-reject rules as other panel settings.

#### Pricing preview

A compact calculator beside the settings form on each tab. Preview values seed from the org settings; editable inputs recalculate dependent values. Edits in the preview do not write back to the form until the form fields themselves are changed.

### Organization access

**URL:** `/admin/organization-access`
**Nav label:** Organization access (workspace switcher, third option — primary user only)
**Page heading:** Organization access
**Purpose:** Primary user administers what other organization members can create and which workspaces they can access.
**Visibility:** Only the primary user. Regular users do not see this option in the workspace dropdown or any permission controls.
**Layout:** Page header with supporting text *Manage what members of your organization can create and which workspaces they can access.* Compact prototype Demo role / Demo org / Demo save selectors sit in the header. Organization users table: User, Project creation, Workspace access, Actions.

#### Primary user vs regular user

- There is exactly **one primary user** per organization. That row is labeled **Primary user** and cannot have administrative access removed.
- **View access** on the primary user opens a read-only configuration panel.
- **Manage** on any other member opens a right-side drawer to edit that member only.

#### User permission configuration

Drawer sections, in order:

1. **Project creation** — *Choose which Audience products this user can create.* Independent toggles for Specialized sample, Instant answers, and Synthetic.
2. **Workspace access** — *Choose which users' workspaces this user can access.* **Accessible workspaces** is a searchable multi-select of every organization member, including the primary user. Default for a first-time configuration: all members selected.
3. **Access level** — For each selected workspace, **Read** or **Read & write**. Default is **Read & write**. Ownership does not change.

**Read:** view projects, project details, monitoring, and reports — no edits.
**Read & write:** view, edit, manage, and take owner-like actions on projects in that workspace.

#### Actions & feedback

- **Update permissions** saves the member. Success toast: *Permissions updated successfully.* Failure toast: *Unable to update permissions. Please try again.*
- Unsaved changes warn before closing the drawer, switching members, or leaving the page.
- Removing a workspace from Accessible workspaces confirms that the user will lose access to that workspace.
- Changing Read & write → Read confirms that the user will lose the ability to modify projects in that workspace.

#### Empty / edge states

- Solo organization (only the primary user): info message that there are no other members to manage yet.
- Large organization: search and a virtualized workspace picker.
- Member with no accessible workspaces: warning in the drawer and **No workspaces** in the table.
- Regular-user demo role: locked empty state — only the primary user can manage organization access.

### My Workspace and Shared Workspaces

**Purpose:** Users switch between their own projects and other organization members’ workspaces they have been granted access to.
**Default:** My Workspace is selected at the start of every session. Shared workspace selection is kept in `sessionStorage` for the rest of the login session only.
**Nav:** Workspace switcher at the top of the sidebar (LivePolls-style dropdown). Trigger shows the active context: *My workspace* / *Private*, *Shared workspace* / owner name, or *Organization access* / *Admin*. Menu items: **My workspace**, then a **Shared workspace** section listing granted users in the same menu, and **Organization access** as the third option for the primary user only. Regular users see only the first two. Empty shared state shows *No shared workspaces*. Long names truncate with a tooltip.
**Project list:** Specialized sample shows only the active workspace’s projects. Header uses *My Workspace* / *Your projects*, or *{Name}'s workspace* / *Projects created by {Name}*, plus a Read or Read & write chip on shared workspaces.
**Create project:** Shown only in My Workspace when the user can create Specialized sample. Creating from a shared workspace returns the user to My Workspace.
**Read:** View projects and details; hide write actions (status change, push, edit, pause, resume, close).
**Read & write:** Existing project actions remain available. Ownership does not change.
**Empty:** My Workspace — *No projects yet* / *Projects you create will appear here.* plus Create when allowed. Shared — *No projects available* / *There are currently no projects in this workspace.*
**Access revoked:** *Access unavailable* / *You no longer have access to {Name}'s workspace.* with **Go to My Workspace**.
**Prototype demo (Specialized sample header):** Typical, Primary user, Empty mine, No shared, Large org, Access revoked. Typical logs in as Sarah Chen (no Organization access option). Primary user logs in as John Smith and shows Organization access in the workspace dropdown.

---

## Terminology

| Term | Definition |
|------|------------|
| Selling CPI | Cost per interview charged to the client |
| Buying CPI | Cost per interview paid to the panel vendor |
| Base CPI | Floor / minimum Selling CPI (Margin based, Override, and B2B) |
| Margin | Percentage markup or factor used to derive Selling/Buying CPI |
| IR | Incidence rate (%) |
| LOI | Length of interview (minutes) |
| Rate card | Matrix of IR/LOI ranges mapped to Selling and Buying CPI |
| Vendor | Panel supplier (e.g. PureSpectrum, Cint) |
| Default variable | Integration variable used during panel setup |
| B2B | Business-to-business project pricing for the account (Base CPI + Margin) |
| Submit for approval | Admin action that sends pricing draft to Uber admin |
| Pending requests | Uber admin inbox listing orgs awaiting approval (shown at the top, above Search and Organization detail) |
| Organization detail | Table of org metadata for the loaded org: Org ID, Org name, User email, License, Account manager |
| View request | Opens full Panel settings for an org with the AM’s proposed changes |
| Comment & supporting documents | Optional note and file uploads Admins can attach before Submit for approval |
| Request log | History of approval requests: Account manager, Date, Pricing model, Status, and Reason |
| Reason | Required explanation from the Uber admin when rejecting a request |
| Save changes | Uber admin action that applies the pending draft as live settings |
| Primary user | The single organization member who can administer Organization access. Administrative access cannot be removed. |
| Organization access | Primary user settings for project creation rights and workspace access of other members |
| Project creation | Whether a member can create Specialized sample, Instant answers, and/or Synthetic projects |
| Accessible workspaces | The organization members whose workspaces another member can open |
| My Workspace | The logged-in user's own workspace — projects they created |
| Shared workspace | Another organization member's workspace the logged-in user has been granted access to |
| Read | View projects, details, monitoring, and reports in a workspace — no edits |
| Read & write | View and edit projects in a workspace. Project ownership does not change |
| Unique responses | Create-project field for selecting previously launched projects whose respondents cannot take this project |
| Project type | Whether a Specialized sample project is **Self service platform** or **Managed Audience** |
| Self service platform | Specialized sample project the user created and launched |
| Managed Audience | Specialized sample project launched by an Audience PM from Mamba Live |
| Credit Logs | Account ledger of Audience credit movements |
| Credited | Credits added to the account (purchase/grant or refund / credit-back) |
| Debited | Credits removed from the account for Audience project delivery / service |
| Adjustment | A posted correction that is neither a standard credit nor debit |
| Acting user | Org user the credit movement is attributed to |

---

## Create project

**Availability:** Specialized sample, when the user can create projects.
**Purpose:** Prepare an Audience project from four inputs. AI suggests criteria, balancing, and feasibility. The project is created only after the user reviews that setup and clicks **Create project**.

**Entry:** **Create project** opens the research agent at `/projects/create/guided`. There is a single Create project button on Specialized sample and Home.

**Research agent** (`/projects/create/guided`)
- Heading: QuestionPro AI icon immediately before **Create project**. No file attach.
- The chat opens without questions. The typing box placeholder is **Share your requirements like number of responses, country, due date and the survey.**
- The user shares requirements in the typing box first. If any of responses, country, survey, or due date is missing, the agent asks for the missing details.
- Recent project cards sit below the chat. Choosing one expands the chat to the bottom, removes the card list, shows the selected project in the thread, and asks only for the survey.
- The typing box has a **Send** icon. **Create** sits outside the typing box and starts analysis after the user confirms.
- When the agent asks for a missing detail, the user can type an answer or pick a suggested option (Claude-style). Response count options are **50, 100, 200, 500, 1000, 2000, 5000**. Countries use a multi-select dropdown. Due date offers suggested dates and a date picker.
- A previous answer can be edited from that message before analysis starts. After the four answers, the agent shows the shared details, asks if the user wants to share anything else, and waits for confirmation (**No, that's all** or **Create**).
- **Skip guided creation** sits directly below the chat box, above the recent project cards, and opens the traditional form at `/projects/create`.
- After the four answers, analysis runs in the chat (Analyzing Survey, Matching Audience Criteria, Configuring Audience and Balancing, Checking Feasibility). A refresh resumes a run that is still in progress.

**Review:** Create project opens with the survey, response count (nearest fielding preset), countries, due date, template, and feasibility already filled in. Criteria can be removed. Approximations are labeled. The project name is still required. **Create project** is the only action that creates the project.

**Prototype outcomes**
- Mobile App Onboarding Feedback — analysis fails at matching. Retry keeps the four inputs.
- Employee Engagement Pulse Survey — no reliable criteria. Nothing is applied.
- A due date within 7 days and 500 or more responses — configuration is kept, feasibility is not by the due date.
- Global Brand Health Check with more than one country — the last country is limited.
- Retail NPS Pulse — balancing is not added.
- Healthcare Benefits in Germany — household income is marked as the closest match.

---

## Create project

**URL:** `/projects/create`
**Purpose:** Configure a new Audience project and review pricing before create.
**Layout:** Two-column — scrollable form (left) + sticky **Your estimate** panel (right).

**Form sections (top → bottom)**
1. **Project name** — WuInput title field, 100-character limit
2. **Source** — Country (WuSelect), Language (WuSelect), Survey (WuMenu + WuButton “Select survey”)
3. **How many responses do you need?** — WuStepper + response preset WuChips (and range control for quick scrubbing)
4. **What are the key parameters for survey fielding?** — Incidence rate (WuStepper + Check with AI), Completion date (WuDatePicker), Survey length (WuStepper)
5. **Countries** — WuButton country tabs + Add country (WuMenu); per-country qualifications shown in a WuCard
6. **Select your audience** — Custom audience (WuButton) + My templates / Default templates as selectable WuCards

**Your estimate**
- Respondents, Cost per completion, Est. completion date, Total
- Feasibility WuChip
- **Create project** primary action
- Self-service vs managed service pricing note

**Actions:** Back → projects list; Create project → saves mock project and opens detail.


**Purpose:** When a Live project is not gaining traffic as expected, users can **Push** the project to accelerate collection.

**Availability**
- **Projects table:** Hover a Live project row — **Push** appears on the right side of the row.
- **Project detail:** Top-right of the **Collection progress** card (Live projects only). **Push** has no icon.

**Flow**
1. User clicks **Push**.
2. Modal asks whether to push at the **Same CPI** or a **Higher CPI**.
3. **Same CPI:** Allowed only if the project has been pushed fewer than 2 times at the current CPI. After 2 same-CPI pushes, Same CPI is disabled.
4. **Higher CPI:** User enters a new CPI that must be at least **10% above** the current CPI.
5. Confirming updates the project CPI (and resets the same-CPI push count when pushing higher) and shows a success toast.

**Demo seeding**
- Some Live list projects start with 0, 1, or 2 same-CPI pushes so both allowed and locked Same CPI states are visible.

---

## Top-up — Closed project

**Purpose:** After a project is **Closed**, collect additional responses — either with the same targeting on this project, or with edited criteria (for example to fill a gender or quota gap).

**Availability**
- When status is **Closed** and the user can write.
- **Project list:** on hover, **Top-up** appears in the same slot as **Push** (Push is only for Live). Not shown on a multi-country parent row or on a top-up child.
- **Single-country detail:** action sits in the project header, to the left of **BI analytics** and **Analytics**. Tooltip: *Collect additional responses for this project.* Not available on a top-up child.
- **Multi-country detail:** **Top-up** sits in the same header slot — to the left of **BI analytics**. It appears when an original country child is selected. It does not appear on the parent (**All**) or on a top-up child.

**Flow**
1. User clicks **Top-up**.
2. Modal asks **How do you want to collect additional responses?**
   - **Same criteria** — Keep the current targeting and add responses to this project.
   - **Edit criteria** — Change targeting or balancing quotas, incidence rate, or completion date. Creates a new top-up project.
3. **Same criteria**
   - Numeric field **Additional responses**, with **Cancel** and **Launch**.
   - Default quantity:
     - If reconciled responses > 0: default = reconciled responses.
     - Otherwise: default = 20% of original required responses (the required count when the project closed).
   - The user can edit the value. **Launch** creates a **Live** child top-up project (named `{original} Topup1`) with the same targeting. The original stays **Closed** as the parent. Parent required responses increase by the additional quantity.
4. **Edit criteria**
   - **Continue** opens Create project in top-up mode, prefilled from the closed project.
   - Project name defaults to `{original name} Topup1` (then Topup2, Topup3, …) and can be edited.
   - Previously used criteria are applied. The user can turn options off, change due date and incidence rate, and set optional **Balancing quotas** (for example 40 males).
   - Survey cannot be changed. Country and language stay the same as the original project.
   - **Launch** creates a **Live** child top-up project under the original parent (same grouping pattern as multi-country). The original stays **Closed**. Parent required responses increase by the additional quantity.

**Parent and children**
- Specialized sample lists the original as an expandable parent. Child top-up rows sit under the parent without extra indent — the **Top-up1** chip already occupies that space.
- A **Top-up1** chip (then Top-up2, Top-up3, …) sits immediately to the left of the child project name on the list, the child detail header, and Top-up projects. The stored Topup1 suffix is not shown in the name.
- Parent Overview shows **Top-up projects** with each child’s status and progress.
- Parent Completes / required count includes the additional top-up responses (collected stays at the original closed count until children collect).

**Multi-country**
- Same **Same criteria** / **Edit criteria** choice, scoped to **one country** — a top-up is not created for every country.
- User selects an original country in Overview. **Top-up** appears in the header to the left of **BI analytics**. The parent (**All**) has no Top-up action. A top-up child cannot be topped up again.
- Launch adds one Live child for that country only, named `{TopupName}_{CC}` (for example `Brand Tracker 2026 Topup1_US`). Other countries are unchanged.
- Parent stays **Closed**. Aggregate required responses increase by the additional quantity for that country.
- **Edit criteria** locks Country and language to the selected country. Targeting edits apply only to that country. Overview lists original countries plus a **Top-up projects** group.

**Demo seeding**
- **US Customer Experience Study Q2 2026** (`ap-001`) is Closed with 50 reconciled responses — default Same criteria Top-up is **50**. Gender criteria: Male, Female.
- **Gamers — Xbox UK** (`ap-006`) is Closed with no reconciliation — default Same criteria Top-up is **10** (20% of 50).

---

## Multi-country Overview — country view

**Purpose:** On a multi-country project **Overview**, switch between aggregate (**All**) and a single country to inspect metrics and collection progress.

**Availability:** Multi-country project detail → **Overview** tab.

**Country dropdown**
- Default selection: **All**
- Options: **All**, then each launched country (flag + label)
- Changing the selection updates metric cards and **Collection progress** for that scope

**When All is selected**
- Metrics and Collection progress are project-wide aggregates
- An additional **Countries** container appears above **Launch criteria & audience configuration**, listing each launched country with status and collection progress

**When a country is selected**
- Metrics and Collection progress reflect that country’s child project only
- The **Countries** progress container is hidden
- Launch criteria reflect that country’s geography and any country overrides

---

## Unique responses

**Availability:** Create project → Unique responses
**Purpose:** Exclude respondents who already took selected previously launched projects.

**Field**
- Searchable multi-select of launched projects (not Bid)
- The user can select more than one project
- Selected projects appear as chips and can be removed
- Empty selection means no unique-response restriction

---

## Mamba — Unified Audience Project Ticket Tool

**Source:** [Mamba PRD (Draft v1.0)](https://docs.google.com/presentation/d/15H7SD9i-YEhSB-6FqDT4qG6EV_Tqzokkl2I-aGWX1iY/edit)
**Nav:** Mamba → Tickets (`/mamba`), Dashboard (`/mamba/dashboard`), Router (`/mamba/router`), Role (`/mamba/role`)
**Demo role:** Admin or Audience PM (persists in session)

**State machine:** Bid → Quote submitted → Win → Live → Closed | Cancelled

### Tickets
**URL:** `/mamba`
**Purpose:** Shared queue of Mamba tickets across Admin-bid, PM-Direct, and API auto-create.
**Layout:** Search, status filter, **Audience PM**, **Owner**, **Client** (searchable dropdown by client email), and **Date** filters. Table columns: Project name, Status, Completes (completed of required), Client, **Owner** (creator name; **Audience** for API auto-create), **PM**. Project name opens the ticket. Status is a dropdown at every stage: Bid → Quote submitted (buying CPI + comments), Quote submitted → Win (selling CPI + deliverables), Win → Live (vendor + survey link), and Close / Cancel from Bid, Quote submitted, Win, or Live.
**Actions:** **Create Mamba** (Admin and Audience PM), **Simulate Audience launch** / **Simulate failed auto-create** (Path 3).

### Create Mamba (Path 1 — Admin and Audience PM)
**URL:** `/mamba/create`
Same process for Admin and Audience PM: search a client account, then enter the brief.
1. Search a client account by email, user ID, or org ID.
2. Results show account name, org ID, and primary contact (email address, never the name).
3. Form: project name, **Countries** (dropdown of countries the project is supposed to target; more than one can be selected), responses required, survey length (mins), field time (days), comment on sample criteria, **Select survey** button then survey link field (optional unless Live).
4. **Admin** creates the ticket in **Bid**. Toast: email sent to the Audience team inbox.
5. **Audience PM** can create the ticket in **Bid**, **Quote submitted**, **Win**, or **Live** by filling that status’s required fields (quote: buying CPI + comments; win: selling CPI + deliverables + optional contract; live: **Vendors** multi-select with **+ Add new** at the top of the dropdown, survey link, assumed IR/LOI, vendor project ID, **Project mapping** and **Respondent mapping** dropdowns (`custom1`–`custom50`), and the 4-digit Project ID shown next to the Project mapping name with a copy control). Live shares the survey URL as `{survey}?{project mapping}={project id}&{respondent mapping}` (no QuestionPro variable). Live auto-creates an Audience project and redirect links.
6. After create, the user is taken to the Mamba tickets list (`/mamba`).
7. Admin can edit all fields while status is Bid; each save re-notifies the team. Admin fields lock from Quote submitted onward. Audience PM can edit ticket details at every stage.

### Ticket detail
**URL:** `/mamba/[id]`
- Tabs sit directly below the ticket header: **Ticket details** (default) and **Activity log**. Ticket details do not show creation path or created-by. **Owner** (creator name; **Audience** for API auto-create) is the differentiator. Fields use a multi-column layout.
- Status control sits top-right, aligned with the ticket name, as a WickUI secondary button with a border (same 10.5rem size as the tickets-table status control). Changing status activates the fields for that step; Close / Cancel are options in this dropdown, not page buttons.
- Bid → Quote submitted (Audience PM): activates Buying CPI and Comments, and replaces **Save changes** with **Submit**. Submitting the quote claims an unclaimed ticket. Those fields are inactive for Admin. Audience PM can edit ticket fields at every stage (bid through live, including closed and cancelled): project name, responses, survey length, field time, sample criteria, survey link, and any quote, win, or live fields already on the ticket.
- Quote submitted → Win (Admin or Audience PM): activates Selling CPI, Comments, and contract upload.
- Win → Live (Audience PM): choose **Go live with** **QuestionPro survey** (default) or **Router**. **Router** links an existing router from `/mamba/router` and uses that router’s masked QuestionPro redirects as the ticket’s single source of redirects (no survey mapping). **QuestionPro survey** activates **Vendors** (multi-select with **+ Add new** at the top so the PM can add a vendor and select more than one). **+ Add new** collects the vendor name plus that vendor’s four redirect links (Complete, Terminate, OverQuota, Quality terminate). The Add vendor modal notes to enter only the vendor redirect URL with the vendor’s variable used to pass IDs, and not the QuestionPro variable (for example enter `https://spectrumsurveys.com/surveydone?st=21&transaction_id`, not `https://spectrumsurveys.com/surveydone?st=21&transaction_id=${custom1}`). Also activates survey link with **Select survey** beside it, assumed IR and assumed LOI (3-digit fields), vendor-side project ID, mandatory **Project mapping** and **Respondent mapping** dropdowns (`custom1`–`custom50`), and the system-generated 4-digit **Project ID** shown next to the Project mapping name with a copy icon. After submit, the ticket shows the survey URL with the selected **Project mapping** custom variable set to the 4-digit Project ID and the **Respondent mapping** custom variable appended with no QuestionPro variable (for example `https://questionpro.com/t/AOu1sZBARmu?custom3=1234&custom1`), plus four project redirect links (Complete `st=21`, Terminate `st=17`, OverQuota `st=18`, Quality terminate `st=20`) in the form `https://audience-api.questionpro.com/webhook/ps-redirect?st=21&transaction_id=${ext_ref}`, plus each added vendor’s redirect links. A secondary **Post** button sits next to **Redirect links**; the Audience PM uses it to post those four project redirects under the selected survey’s Finish options. Live auto-creates an Audience project under the client account.
- Close (Audience PM): the PM must confirm **Responses collected**, **Total cost**, and **Credits to deduct** from the client account. Defaults are always calculated from buying CPI, selling CPI, and responses already collected (total cost = buying CPI × responses; credits = selling CPI × responses). Changing responses collected recalculates cost and credits. The PM can edit the figures, then **Submit closure**. Cancelled tickets do not require this confirmation.
- Invalid transitions show an error naming the actor and required state.
- **Activity log** records edits, claims, transitions, and emails in a dated timeline. Comments appear on the right of that activity: sample-criteria comments from bid creation (and bid edits), plus comments entered during a status change (quote, win, close/cancel).

### Create Mamba (Path 2 — PM-direct)
Audience PM uses the same Create Mamba form (`/mamba/create`) and can open the ticket at **Live** (or Bid / Quote submitted / Win) by filling the required fields. `/mamba/create/pm-direct` redirects to `/mamba/create`.

### Path 3 — API auto-create
**Simulate Audience launch** creates a ticket in Bid and immediately transitions to Live in one step, linked to an Audience project (no duplicate for native launches). Failed auto-create logs an Ops alert and does not block the project launch.

### Dashboard
**URL:** `/mamba/dashboard`
Analytical dashboard of monthly projects raised, launched, and completed, plus responses collected, vendor delivery, and project-manager delivery. A filter at the top scopes analysis to **Month**, **Quarter**, or **Year**. Choosing Month shows a month and year dropdown; Quarter shows a quarter and year dropdown; Year shows a year dropdown. The user can also pick a custom range with the date picker, and filter to a **Client** account via a searchable dropdown by client email.

Six analysis categories:

1. **Financials (Gross, Cost basis and NET)** — total Gross, Cost basis, and NET for the selected month, quarter, or year.
2. **Regional projects** — for Region GMs: projects delivered, Gross, and profit / NET by region.
3. **DC wise projects** — projects created vs launched, responses collected, and profit by delivery center.
4. **Created vs launched vs completed** — how many projects were created vs converted (launched) vs marked complete.
5. **Vendor specific details** — responses delivered by vendor, amount paid to the vendor, and margin made through that vendor.
6. **Project manager** — projects managed by each PM, responses delivered, Cost basis, NET, Gross, how many were launched by PMs, and how many projects are from the Audience platform.

Bar and pie charts plus tables. Profit fields are visible to every Admin-platform user in MVP.

### Router
**URL:** `/mamba/router`
**Source:** [Scope — Audience Router Studies (MAMBA)](https://docs.google.com/document/d/1UUv913wGYuEUnI-x_g4zdnaVHy8PUec__DLxasnSIsg/edit)
**Purpose:** Internal-only workspace for router studies: third-party hosted surveys (Qualtrics, SurveyMonkey, and others) that need QuestionPro-masked outcome redirects so clients never see panel identity.
**Tabs:** **Router** (default), then **Panel**.

**Panel:** List, search, and status filter. **Add panel** collects panel name, optional notes, and raw panel redirects for Complete, Terminate, OverQuota, and Quality terminate. URLs must be well-formed http(s). Saved panels are reusable inventory. **Edit** updates redirects. **Active / Inactive** — a panel cannot be made inactive while an active router still uses it. An Audience PM can **Remove** a panel that is not used by a router. Raw panel URLs are internal only. On QuestionPro survey Live, the Audience PM can also remove a custom vendor from the vendor dropdown.

**Router projects:** **Create router** collects router name, a panel dropdown (active panels only), and optional notes. Saving generates a project-specific masked QuestionPro redirect set (`https://audience-api.questionpro.com/webhook/router?rid={RT-code}&st=21|17|18|20`) for the four outcomes. **View links** copies the masked set for client share. The same panel can power many routers. Each router gets its own masked set. A router can be linked to one Mamba ticket.

**Ticket linking:** On Create Mamba (Live) or Win → Live, **Go live with** defaults to **QuestionPro survey**. The Audience PM can instead choose **Router** and pick a router instead of the QuestionPro survey mapping process. The ticket stores the router, shows the masked redirects, and does not create a specialized-sample project or post Finish options. Mapping Live remains available for QuestionPro-hosted surveys.

### Role
**URL:** `/mamba/role`
**Purpose:** Add or remove the Project manager role.
List of people who have the Project manager role, with search. **Add project manager** opens a modal for name and email. **Remove** asks for confirmation, then drops that person from the role. Existing ticket assignments stay on the ticket.

### Settings
**URL:** `/settings`
**Nav label:** Settings (sidebar footer, below Panel settings)
**Page heading:** Settings
**Purpose:** User-level defaults for Specialized sample and Instant answers, plus the client Notification centre.
**Layout:** Page header **Settings**. Tabs in order: **Specialized sample** (default) → **Instant answers** → **Notification centre**.

**Specialized sample:** Card **Default settings**. Fields in order: **Country**, **Required responses in count**, **IR in percentage**, **Completion in days**, **Custom variable** (Custom1–Custom5). **Save** persists. **Reset** discards unsaved edits.

**Instant answers:** Two cards, matching the current Settings layout. Left **Survey creation defaults** — **Default survey location**, **Default country**, **Default question type**, **Default number of responses** (10 / 100 / 300 / 600 / 1000 plus custom). **Save** / **Reset**. Right **Slack integration** — Instant answers Slack copy and **Add to Slack** (becomes **Disconnect Slack** when connected).

**Notification centre:** Client-facing email event toggles. Groups: **Managed services** then **Specialized sample**. **Turn all on** / **Turn all off** per group. Turning an event off suppresses email to the client for that event. Internal stakeholder emails (AM / PM / CSM / Sample Projects alias) are not suppressed here.
**Client-togglable events:**
- MS-4C Managed project went Live (with monitor link)
- MS-5C Managed project Closed
- SS-1 Specialized Sample launched
- SS-3 Struggle escalation to client
- SS-4 IR Management alert
- SS-5 Project closed summary
- SS-6 Reconciliation submitted
- SS-7 Progress milestones (25/50/75/100)
- SS-8 Live > 30 days reminder
Defaults: all on. Toggles save immediately.

### Panel notification settings
**URL:** `/admin/panel-settings` tab **Notifications**
**Purpose:** Account-level email notification toggles for AMs and admins. Per-event, not a global mute. Independent of pricing approval.
**Layout:** Groups **Managed services** then **Specialized sample**. Each event shows To / CC routing and a toggle. **Turn all on** / **Turn all off** per group.
Does not require Uber admin approval. Client Notification Center can still mute client-facing emails.
**Events:** MS-1 through MS-5C and SS-1 through SS-8.

