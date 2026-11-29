---
title: Enterprise migration assessments and cloud strategy
summary: Migration assessments and delivery, from AWS Partner Network discovery and business cases to target architectures and a cloud marketplace launch.
role: APN Cloud Migration Architect & Technical Lead
scope: Enterprise VMware estates, multi-region discovery, AWS Transform business cases, and target architecture design
---

## Problem · Migration scale, legacy constraints, and making the business case to executives

Organizations moving from legacy virtualized infrastructure or monolithic architectures to AWS run into the same problems: little visibility of workload dependencies, uncertain multi-year returns, unquantified migration risk, and organizational inertia. Without structured discovery and TCO modeling, cloud programs stall before migration begins.

As part of AWS Partner Network (APN) delivery engagements, my role centered on guiding enterprise clients through the **AWS Migration Acceleration Program (MAP)** framework: moving from automated on-premises discovery to executive-validated Directional Business Cases (DBC) and production-ready target architecture blueprints.

## Solution · A phased, data-driven migration lifecycle

The engagements followed the AWS MAP methodology, measuring the estate before planning the move:

1. **Assess Phase**: Automated inventory collection, 6-pillar Cloud Adoption Framework (CAF) evaluation, and 3–5 year TCO financial modeling in AWS Transform.
2. **Mobilize Phase**: Well-Architected Landing Zone planning, cross-account security guardrails, service-to-service mapping, and 7Rs workload categorization.
3. **Migrate & Modernize Phase**: Migration wave sequencing, cutover runbooks, containerization, and managed database adoption.

## Architecture · Discovery tooling, identity federation, and target blueprints

Discovery has to be accurate without disturbing running production systems. Depending on client security boundaries, discovery was executed via **AWS Transform Agentless Collector OVA appliances** deployed directly into VMware vCenter clusters, or automated ingestion and normalization of deep RVTools exports.

Where enterprise identity systems got in the way (such as legacy SAML configurations blocking assessment workspace access), coexistence architectures bridged the enterprise SAML IdP with **AWS IAM Identity Center (SAML + SCIM)** without disrupting existing developer workflows.

### Implementation notes

- **Precision utilization modeling:** Captured real-world CPU, RAM, and disk utilization percentiles over 24+ hour collection windows to avoid naive 1:1 lift-and-shift server sizing.
- **Licensing optimization:** Modeled Microsoft Windows Server and SQL Server Bring-Your-Own-License (BYOL) vs. AWS License-Included scenarios to identify licensing cost reductions.
- **Dependency mapping:** Ingested source/destination IP connection flows to package interconnected application tiers into coherent migration waves, preventing split-brain network dependencies during cutover.

## Security · Least privilege discovery and air-gapped support

Discovery mechanisms operated strictly within read-only service account boundaries. For air-gapped or restricted financial environments, the discovery tool operated fully offline, collecting performance metrics locally and exporting encrypted assessment files for offline ingestion into AWS Transform.

## Delivery · Securing migration funding and executive sponsorship

The primary milestone of the Assess phase is delivering the **Directional Business Case (DBC)** and **Migration Readiness Assessment (MRA)** report. These documents give executives the financial and technical case for investment approval, and qualify the work for AWS MAP partner co-funding in the Mobilize and Migrate phases.

## Outcome · Right-sized plans across different estates

Across several client engagements, this method turned on-premises estates with little visibility into right-sized AWS architectures, with millions in projected infrastructure savings and 7Rs roadmaps to act on.

## Case studies · Migration and modernization engagements

<div class="case-study-links">
{{caseStudyLinks}}
</div>

A completed move of business email from Zoho Mail to Microsoft 365 is written up as a [step-by-step article](../../writing/zoho-mail-to-microsoft-365-migration.html).
