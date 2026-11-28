# SAFI — captured requirements and open decisions

## Confirmed
- Two sections only: Safety Check and Permit Tracker.
- MERN, JavaScript only, Tailwind CSS only.
- Desktop/tablet/large-screen-first, responsive mobile support.
- Enterprise-quality, consistent design system and fast, instant-feeling UX.
- Safety-first identity: protecting people, preventing harm, supporting safe return home.
- Safety Check handles high-risk jobs only. Authorized Safety Personnel receive individual live alerts; sign-in creates an active job; sign-out removes it from the active board but preserves history.
- Safety kiosk requires an authorized Safety Personnel session; public users cannot use it.
- Permit Tracker roles: Operator and SAP Personnel. Safety Check role: Safety Personnel. Admin oversees the entire application.
- Operator-submitted permit records remain pending across midnight until matched.
- SAP closure without a matching operator permit is flagged for review.
- Unmatched flags are not automatic proof of misconduct.
- Admin approves accounts and can suspend suspicious accounts; audit records are retained.

## Initial implementation assumptions (must be confirmed)
- Initial match key is normalized permit number + area.
- Discipline is for filtering/reporting and is not part of the match key.
- Operator area is used as the default area filter; other authorized roles can view broader records.
- Sign-out lookup uses permit number + equipment tag.
- Safety sign-in/sign-out currently requires an approved Safety Personnel account. Dedicated kiosk mode with hardened device lockdown is not yet implemented.
- Manual SAP closure entry is used; no direct SAP connection exists.

## Open decisions before a real pilot
1. Exact SAP identifiers and approved source interface (permit, work order, notification, or a combination).
2. Matching exceptions, duplicate permits, partial permits, reissued permits, and correction workflow.
3. Complete plant area-to-location mapping and approved discipline list.
4. Whether SAP Personnel can view all areas and which operator roles can view All Areas.
5. Whether supervisors need accounts and what permissions they require.
6. Safety alert distribution by area/responsibility, acknowledgement, escalation, and offline fallback.
7. Whether job sign-out means completed, paused, leaving site, or break; current simple behavior treats sign-out as no longer active.
8. How to prevent another person signing out a job using only permit + equipment tag.
9. Secure ID-card and profile-photo upload/storage, retention, privacy and access controls.
10. Corporate SSO/MFA, account approval workflow, audit retention, backups, deployment and load test targets.
11. SAP integration security architecture and NLNG IT approval.
