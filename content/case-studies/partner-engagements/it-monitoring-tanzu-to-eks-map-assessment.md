---
title: Enterprise IT monitoring · VMware Tanzu to EKS assessment
date: 2026-09-17
nav: IT monitoring Tanzu to EKS MAP
label: Kubernetes modernization
heading: Assessing VMware Tanzu workloads, Dell VxRail footprints, and architecting Amazon EKS target states
project: partner-engagements
layer: Migration & strategy
order: 25
stack: [Amazon EKS, VMware Tanzu, Karpenter, AWS Transform, RVTools, Dell VxRail, AWS MAP]
tags: [kubernetes, eks, tanzu, vmware, migration, map-assess, karpenter, finops]
summary: An AWS MAP Assess evaluation for a European IT monitoring enterprise, transitioning VMware Tanzu Kubernetes to Amazon EKS with Karpenter and a TCO analysis.
problem: |
  A European IT infrastructure and network monitoring software company operated
  its core commercial platforms, continuous integration runner fleets, and extensive QA test
  farms across on-premises Dell VxRail clusters running VMware Tanzu. Facing impending
  hypervisor licensing price increases and substantial physical colocation datacenter lease
  overheads, the organization initiated an AWS Migration Acceleration Program (MAP) assessment.
  The initiative required deep container-level discovery, VPC CNI IP capacity planning,
  stateful data persistence mapping, and a 3-year TCO business case for
  a complete datacenter exit.
solution: |
  Serving as Lead Cloud Architect, led the technical workload assessment and EKS
  target state architecture. Built a 33-question evaluation matrix spanning
  container resource requests/limits, network policies, and pod storage drivers. Designed the
  target AWS platform transitioning VMware Tanzu workloads to Amazon EKS using Karpenter
  with AWS Graviton and Spot instances, mapped relational databases to Amazon Aurora, and authored
  the compute right-sizing report (projecting ≥ 25% compute savings) and the AWS MAP customer
  sign-off package.
flowLabel: VMware Tanzu to Amazon EKS migration assessment pipeline
flow:
  - step: On-premise Tanzu & VxRail discovery
    note: Analyzing Dell VxRail hyperconverged clusters, VMware Tanzu worker nodes, persistent volume claims, and Fiber Channel SAN storage.
  - step: Kubernetes architectural gap analysis
    note: Evaluating VPC CNI subnet IP capacity, IAM Roles for Service Accounts (IRSA), Velero cluster backup SLAs, and container security scanning.
  - step: Target Amazon EKS architecture design
    note: Designing multi-AZ VPC infrastructure, Karpenter-managed node provisioning on Graviton3/Spot instances, and managed AWS data services.
  - step: TCO modeling & MAP customer sign-off
    note: Calculating VMware licensing cost avoidance, colocation datacenter lease elimination, and delivering executive business case deliverables.
enables: |
  A plan to leave on-premises hypervisor licensing, container autoscaling with
  Karpenter on Graviton, and a sequence for retiring the colocation datacenter.
outcomes:
  - value: ≥ 25%
    label: Projected compute cost reduction via EKS right-sizing and Karpenter
  - value: 100%
    label: VMware Tanzu workloads mapped to cloud-native Amazon EKS

---

## Assessment · Overcoming hypervisor licensing pressure with cloud-native Kubernetes

Software companies on on-premises hyperconverged infrastructure face rising virtualization licensing fees, hardware maintenance cycles (Dell servers, Fiber Channel SANs), and fixed compute capacity that limits continuous integration (CI) testing throughput.

As Lead Cloud Architect for this AWS Migration Acceleration Program (MAP) Assess engagement, the work was to lead the technical discovery of the client's on-premises environment across their European headquarters and colocation datacenters, and design a lower-cost target state on AWS centered on **Amazon EKS**.

### Implementation notes

- **Kubernetes assessment framework:** To cover what hypervisor discovery misses, a Kubernetes assessment questionnaire was written spanning 33 architectural dimensions, covering pod resource `requests` and `limits`, ingress controllers, network policy enforcement, and Prometheus metrics retention.
- **VPC CNI IP capacity planning:** Evaluated AWS VPC CNI behavior where secondary private IPs are assigned directly to pods. Designed secondary CIDR blocks (`100.64.0.0/16`) for pod networking to prevent private IPv4 address exhaustion in production subnets.
- **Dynamic autoscaling with Karpenter:** Modeled replacing static on-premise Dell VxRail worker nodes with Amazon EKS using **Karpenter**. By combining Graviton (ARM64) for baseline microservices with auto-scaling EC2 Spot instances for ephemeral GitLab CI runners and QA probe test farms, the architecture projected over 25% compute cost savings.
- **Persistent storage replatforming:** Analyzed stateful container workloads backed by Fiber Channel SAN and NFS shares. Defined clear replatforming pathways: moving transactional relational databases to **Amazon Aurora PostgreSQL**, shared developer file storage to **Amazon EFS** and **FSx for Windows**, and backup repositories to **AWS Backup** with automated S3 lifecycle tiering.

## Architecture · Current state vs. target Amazon EKS platform

The target state architecture transitioned physical hyperconverged hardware and self-managed Kubernetes into managed cloud-native AWS primitives:

- **Compute & Orchestration:**
  - *Current State:* VMware Tanzu Kubernetes running across 4 Dell VxRail ESXi physical hosts with static CI runner fleets.
  - *Target State:* Amazon EKS (Multi-AZ) with Karpenter just-in-time node provisioning, using AWS Graviton3 (ARM64) for baseline microservices and auto-scaling EC2 Spot instances for ephemeral CI/CD runners.
- **Relational Databases & Persistent Storage:**
  - *Current State:* Self-managed PostgreSQL and BI reporting databases residing on physical Fiber Channel SAN arrays.
  - *Target State:* Amazon Aurora PostgreSQL Multi-AZ with automated storage autoscaling and cross-AZ read replica offloading.
- **Shared File Storage & Backup Repositories:**
  - *Current State:* On-premises Windows SMB shares and Veeam NFS backup storage targets.
  - *Target State:* Amazon FSx for Windows File Server, Amazon EFS, and AWS Backup with automated lifecycle transitions to Amazon S3 Glacier Deep Archive.

## FinOps & TCO · Quantifying VMware cost avoidance and datacenter exit

The financial business case evaluated three core economic drivers:
1. **VMware Licensing Cost Avoidance:** Moving from VMware Tanzu to managed Amazon EKS would remove the annual hypervisor core licensing fees.
2. **Hardware Refresh Avoidance:** Retiring Dell servers, rack storage, and SAN switches would avoid a multi-million-dollar hardware refresh (CapEx).
3. **Colocation Lease Elimination:** Decommissioning the colocation facility would remove recurring power, cooling, rack space, and dedicated physical transit costs.

## Outcome · AWS MAP customer sign-off

The assessment concluded with the formal delivery of the **Amazon EKS Target Architecture Blueprint**, the **Compute Right-Sizing & Savings Plans Report**, and the **AWS MAP Customer Sign-Off Template**. Client leadership and AWS partner governance approved the deliverables, clearing the way to begin the MAP Mobilize phase.
