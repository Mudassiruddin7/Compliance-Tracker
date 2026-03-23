TRUNCATE TABLE tasks, clients RESTART IDENTITY CASCADE;

INSERT INTO clients (id, company_name, country, entity_type)
VALUES
  (1, 'Arjun Textiles Pvt Ltd', 'India', 'Private Limited'),
  (2, 'Meridian Consulting LLP', 'United Kingdom', 'LLP'),
  (3, 'Zephyr Logistics Solutions FZ-LLC', 'United Arab Emirates', 'FZ-LLC'),
  (4, 'North Harbor Foods Private Limited', 'India', 'Private Limited'),
  (5, 'BluePeak Analytics GmbH', 'Germany', 'GmbH'),
  (6, 'Cedar Stone Studio Sole Proprietorship', 'Singapore', 'Sole Proprietorship');

INSERT INTO tasks (client_id, title, description, category, due_date, status, priority)
VALUES
  (1, 'File GST Return - Q4', 'Final review of purchase and sales ledgers is still pending from the client controller.', 'tax', '2026-03-19', 'pending', 'high'),
  (1, 'ESIC contribution upload', 'Upload payroll contribution file after payroll sign-off comes in before noon.', 'payroll', '2026-03-23', 'in_progress', 'medium'),
  (1, 'Board resolution register update', 'Update register after the March board resolutions are signed and archived.', 'secretarial', '2026-03-29', 'pending', 'medium'),
  (1, 'Transfer pricing support pack', 'Assemble the transaction summary for the statutory audit support file.', 'audit', '2026-04-10', 'pending', 'high'),
  (1, 'Professional tax payment confirmation', 'Payment was made last week and acknowledgement has been downloaded.', 'tax', '2026-03-12', 'completed', 'low'),
  (1, 'Monthly labour law notice check', 'Verify factory-floor notice board updates against the current state template.', 'regulatory', '2026-04-01', 'pending', 'low'),
  (1, 'Advance tax estimate refresh', 'Refresh cash profit assumptions before sharing the estimate with the CFO partner.', 'tax', '2026-04-06', 'pending', 'high'),
  (2, 'PAYE filing', 'Payroll file is ready but the submission window was missed while waiting on one correction.', 'payroll', '2026-03-21', 'pending', 'high'),
  (2, 'Companies House confirmation statement draft', 'Draft prepared and awaiting shareholder register confirmation from the client team.', 'regulatory', '2026-03-25', 'in_progress', 'high'),
  (2, 'Quarterly VAT reconciliation', 'Tie VAT payable balance to the quarter-end return before filing.', 'tax', '2026-03-30', 'pending', 'medium'),
  (2, 'Partner drawings review', 'Review drawings and reimbursements ahead of the external auditor request list.', 'audit', '2026-04-07', 'pending', 'medium'),
  (2, 'Registered office document retention check', 'Confirm statutory documents are archived in the shared drive and physical cabinet.', 'secretarial', '2026-04-04', 'pending', 'low'),
  (2, 'HMRC authorization renewal', 'Renewal completed and proof stored in the client dossier.', 'regulatory', '2026-03-14', 'completed', 'medium'),
  (2, 'Expense reimbursement payroll true-up', 'Run the true-up once the final reimbursement sheet is approved by finance.', 'payroll', '2026-03-23', 'pending', 'medium'),
  (3, 'VAT return submission', 'Input figures are ready and the return needs final review before portal submission.', 'tax', '2026-03-17', 'in_progress', 'high'),
  (3, 'Trade license renewal packet', 'Collect lease copy and passport renewals before the free-zone filing deadline.', 'regulatory', '2026-03-28', 'pending', 'high'),
  (3, 'WPS payroll transfer confirmation', 'Confirm bank transfer file and salary information match the payroll summary.', 'payroll', '2026-03-24', 'pending', 'medium'),
  (3, 'Ultimate beneficial owner register review', 'Review register against the latest cap table and onboarding documents.', 'secretarial', '2026-04-05', 'pending', 'medium'),
  (3, 'Inventory audit lead schedule', 'Prepare the movement rollforward requested by the audit manager.', 'audit', '2026-04-12', 'pending', 'high'),
  (3, 'Customs bond acknowledgement archive', 'Archive was updated after last week''s customs broker confirmation.', 'regulatory', '2026-03-08', 'completed', 'low'),
  (3, 'Excise support memo', 'Draft a short memo on the packaging classification raised during review.', 'tax', '2026-04-01', 'pending', 'medium'),
  (4, 'TDS return filing', 'Client still owes the vendor ledger reconciliation needed to lock the return.', 'tax', '2026-03-22', 'pending', 'high'),
  (4, 'Food safety license renewal tracker update', 'Update supporting attachments and double-check the premises license validity.', 'regulatory', '2026-03-27', 'pending', 'medium'),
  (4, 'Factory payroll variance review', 'Investigate the overtime spike before payroll is signed off.', 'payroll', '2026-03-23', 'in_progress', 'medium'),
  (4, 'Minutes upload for March operations committee', 'Upload signed minutes and cross-reference them in the compliance calendar.', 'secretarial', '2026-03-31', 'pending', 'low'),
  (4, 'Year-end stock count support', 'Coordinate with plant operations on the external auditor attendance plan.', 'audit', '2026-04-08', 'pending', 'high'),
  (4, 'Professional tax challan archive', 'Payment and acknowledgement are filed in the statutory folder.', 'tax', '2026-03-13', 'completed', 'low'),
  (4, 'Labour welfare fund declaration', 'Draft declaration and attach latest employee headcount report.', 'regulatory', '2026-04-03', 'pending', 'medium'),
  (5, 'VAT advance payment review', 'Check prior month input offsets before confirming the payable amount.', 'tax', '2026-03-26', 'pending', 'high'),
  (5, 'Bundesanzeiger publication checklist', 'Publication package is waiting on one signed director representation letter.', 'regulatory', '2026-03-18', 'pending', 'high'),
  (5, 'Payroll social contribution filing', 'Reconcile payroll export with the contribution portal totals before release.', 'payroll', '2026-03-25', 'in_progress', 'medium'),
  (5, 'Managing director service contract filing', 'Upload the signed contract addendum to the legal document repository.', 'secretarial', '2026-04-02', 'pending', 'low'),
  (5, 'Intercompany support schedule', 'Prepare supporting schedules for charges across the EU entities.', 'audit', '2026-04-09', 'pending', 'medium'),
  (5, 'Trade tax notice archive', 'Assessment notice was archived after partner review.', 'tax', '2026-03-10', 'completed', 'low'),
  (5, 'Data processing register refresh', 'Update vendor list and retention periods in the compliance register.', 'regulatory', '2026-04-04', 'pending', 'medium'),
  (6, 'Estimated tax instalment check', 'Validate the instalment estimate against current quarter revenue trends.', 'tax', '2026-03-24', 'pending', 'medium'),
  (6, 'BizFile annual return draft', 'Prepare draft annual return with the latest registered address details.', 'regulatory', '2026-03-29', 'pending', 'high'),
  (6, 'CPF payment upload', 'The payroll upload missed its target while waiting for one corrected salary line.', 'payroll', '2026-03-20', 'pending', 'high'),
  (6, 'Client document register tidy-up', 'Archive KYC renewals and rename folders using the current filing convention.', 'secretarial', '2026-04-01', 'pending', 'low'),
  (6, 'Revenue audit support binder', 'Build the support binder requested in the notice for the sample review.', 'audit', '2026-04-11', 'pending', 'medium'),
  (6, 'Work pass declaration acknowledgement', 'Acknowledgement saved in the shared compliance folder.', 'regulatory', '2026-03-15', 'completed', 'low'),
  (6, 'Withholding tax remittance review', 'Waiting on one vendor certificate before final remittance confirmation.', 'tax', '2026-04-06', 'in_progress', 'medium');

SELECT setval(pg_get_serial_sequence('clients', 'id'), COALESCE((SELECT MAX(id) FROM clients), 1), true);
SELECT setval(pg_get_serial_sequence('tasks', 'id'), COALESCE((SELECT MAX(id) FROM tasks), 1), true);
