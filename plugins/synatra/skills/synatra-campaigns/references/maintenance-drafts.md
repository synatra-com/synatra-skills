# Recurring maintenance drafts

Use this after the deployed app exposes **Prepare Maintenance Campaign Draft**. Agree the template, audience, consent basis, sender, reviewer, timezone and preparation hour with the user before configuring a real workflow.

1. Open the workspace's **Automation → Pipelines** page (`/workspace/<tenantId>/automation/pipelines`). Create a workflow owned by the person responsible for the drafts.
2. Choose **Scheduled**, weekly on **Monday**, at the agreed hour in the agreed IANA timezone.
3. Add **Prepare Maintenance Campaign Draft**. Set **Campaign name**, **Template ID**, **Timezone**, **Reviewer user ID** and the explicit **Consent policy** (`implicit`, `explicit` or `double_opt_in`). The reviewer needs campaign read permission; the owner needs campaign write permission.
4. Put `[[MAINTENANCE_WINDOW]]` in the template where the dated window belongs. The step's default **Date placeholders** value is:

   ```json
   [{"token":"[[MAINTENANCE_WINDOW]]","value":"maintenance_window"}]
   ```

5. Set **Date rule**, for example:

   ```json
   {"kind":"second_sunday_after_patch_tuesday","windowStart":"21:00","windowEnd":"05:00"}
   ```

   Patch Tuesday is the second Tuesday. Maintenance starts twelve days later, on Sunday, and the draft is prepared on the preceding Monday. Times use the step's timezone, including daylight-saving changes. Contact merge fields stay unchanged.

6. Set **Audience** to one agreed source:

   ```json
   {"sourceType":"segment","segmentId":"SEGMENT-ID"}
   ```

   Alternatives are `{"sourceType":"listview","listViewId":"VIEW-ID"}` and `{"sourceType":"workspace"}`. Each month uses current audience membership.

7. Set **Sender**, for example:

   ```json
   {"sendSource":"marketing_provider","domainConnectionId":"DOMAIN-ID","fromAddress":"news@example.com","preferenceTopicId":"TOPIC-ID"}
   ```

   Choose the correct active preference topic so every draft retains the intended topic. Optional fields are `marketingSenderIdentityId`, `fromName` and `replyToAddress`. A connected mailbox uses `{"sendSource":"connected_mailbox","fromAddress":"owner@example.com"}`; its own name and reply path apply.

8. Save and enable. In a notice week, the owner can run it by hand to verify preparation. The step output contains `campaignUrl`; open it and review the dates, audience and sender. `reviewerNotificationQueued` means queued; ask the reviewer to confirm receipt.

Running it again that month reuses the draft without overwriting edits or queueing another notification. A failed notification can retry separately. Deleting the draft does not recreate it. The step never launches or schedules customer delivery: use the normal campaign test and launch approvals.

Only the owner can run, change or enable preparation. Other workflow writers can deactivate it. If the owner leaves, deactivate and recreate under the new owner; account for any existing draft for that month before enabling the replacement. Suppression segments are not configured by this step; add any required ones to the draft before review. Normal launch-time consent and suppression still apply.
