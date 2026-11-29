---
title: Five checkpoints for diagnosing an EKS ingress incident
summary: |
  To a user, an ingress incident is one outage. Between the request and the
  pod there are five boundaries. Checking them in a fixed order finds the
  failing one before anyone changes the system.
date: 2026-09-17
tags: [Kubernetes, Incident response, Amazon EKS, Observability]
related: [tolling/cloud-foundation]
---

To a user, an ingress incident looks like a single outage. Between the request and the pod there are several boundaries, and any of them can be the cause. DNS may resolve the wrong endpoint, the load balancer may have unhealthy targets, a security group or network policy may block the target path, or the application may return an error after the request arrives.

Without a fixed order of evidence, responders change several layers at once and lose the original signal. The method below uses the request path itself as the diagnostic spine. It came out of incident work on an electronic tolling platform running on Amazon EKS.

## The five checkpoints

1. **Route 53 name.** Confirm that the queried name, record, alias target, and TTL are the endpoint intended for the environment.
2. **Application Load Balancer listener.** Verify listener rules, certificate behavior, response codes, and the target group selected for the host and path.
3. **Target registration and health.** Compare registered targets with the Kubernetes Service endpoints, and read the health-check reason codes.
4. **Cluster network path.** Check security groups, subnet routes, network policy, and AWS Load Balancer Controller events for the selected targets.
5. **Pod and application.** Reproduce from an in-cluster client, and correlate container logs, readiness state, and application responses.

Each checkpoint produces evidence that narrows the cause. CloudWatch and Kubernetes logs keep that evidence while a reversible routing or deployment change is evaluated separately from the investigation.

## Ingress is a chain of contracts

Ingress is not one Kubernetes object. Route 53 must point at the right edge, the load balancer must select the right listener and target group, the controller must reconcile the intended objects, targets must pass health checks, and the pod must be ready to serve the request. Each link is a contract that can be checked on its own.

Three habits keep the investigation clean:

- **Start outside the cluster.** Capture the exact hostname, path, status code, response headers, and timestamp before looking at pods.
- **Compare desired and observed state.** Read the Ingress, Service, EndpointSlices, controller events, target registrations, and target health as one chain.
- **Separate mitigation from cause.** A rollback, a target drain, or a temporary route change may restore service, but it is recorded separately from the evidence that identifies the fault.

## Preserve evidence while restoring service

Incident access is scoped to the affected cluster and AWS resources. Logs and events are read before changes where possible, and sensitive headers and payloads are redacted from incident notes. Every emergency change keeps an owner, a timestamp, a reason, and a rollback condition. Network controls are investigated as boundaries, not disabled as a first response.

## Rehearse it before you need it

The runbook is tested in a non-production environment with intentionally unhealthy targets, a mismatched Service selector, and a blocked network path. Each exercise must show that responders can tell the resulting symptoms apart and restore the known-good configuration. In production, the checkpoints go into the on-call workflow and the alert links, without changing application behavior just to make a dashboard look healthy.

## What it does not solve

- A structured method reduces ambiguity in an investigation, but it cannot prevent every bad deployment or cloud-provider failure.
- A health check proves one probe path, not every user journey.
- Centralized logs make correlation easier, but they need retention, access control, and cost management.

## What changed, and what to measure next

Ingress troubleshooting now has a stable order of operations, and DNS, platform, networking, and application responders share one vocabulary for it.

The next step is a synthetic request that carries the same correlation ID through the edge, the load balancer, the controller, and the application. A tabletop exercise can then measure investigation time and the number of handoffs.
