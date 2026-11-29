(function () {
  "use strict";
  /* Failover sequence animation */
  var DEFAULT_CAPTION =
    "Click <b>Play failover sequence</b> to step through the documented recovery components.";
  var steps = [
    {
      line: "fl-0",
      from: { x: 100, y: 95 },
      to: { x: 255, y: 95 },
      nodes: ["fn-0", "fn-1"],
      caption:
        "A CloudWatch alarm detects a lost heartbeat and invokes the failover Lambda.",
    },
    {
      line: "fl-1",
      from: { x: 255, y: 95 },
      to: { x: 410, y: 95 },
      nodes: ["fn-1", "fn-2"],
      caption:
        "The Lambda acquires a conditional lease in <b>DynamoDB</b> to coordinate recovery attempts. A lease alone does not fence the old node or prevent competing writers.",
    },
    {
      line: "fl-2",
      from: { x: 410, y: 95 },
      to: { x: 565, y: 95 },
      nodes: ["fn-2", "fn-3"],
      caption:
        "The <b>license-pinned network interface</b> is detached from the failed node and reattached to the standby in the same Availability Zone, carrying its MAC address and static IP with it.",
    },
    {
      line: "fl-3",
      from: { x: 565, y: 95 },
      to: { x: 670, y: 95 },
      nodes: ["fn-3", "fn-4"],
      caption:
        "The documented sequence promotes and checks services before stopping the degraded host. This ordering needs explicit safety validation: the old owner must be unable to serve or write during promotion, including when commands fail.",
    },
  ];
  window.playDiagram({
    button: "failoverPlayBtn",
    pulse: "failoverPulse",
    caption: "failoverCaption",
    rest: DEFAULT_CAPTION,
    steps: steps,
  });
})();
