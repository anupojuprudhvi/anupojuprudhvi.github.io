(function () {
  "use strict";
  /* Read-path animation */
  var DEFAULT_CAPTION =
    "Click <b>Show the read path</b> to see how a live vitals reading reaches a dashboard without ever putting reporting load on the operational database.";
  var steps = [
    {
      line: "cl-0",
      from: { x: 100, y: 95 },
      to: { x: 255, y: 95 },
      nodes: ["cn-0", "cn-1"],
      caption:
        "A device reading comes in through the integration gateway to the application tier.",
    },
    {
      line: "cl-1",
      from: { x: 255, y: 95 },
      to: { x: 410, y: 95 },
      nodes: ["cn-1", "cn-2"],
      caption:
        "The application tier writes it to the <b>operational database</b> — the system of record for live clinical state.",
    },
    {
      line: "cl-3",
      from: { x: 255, y: 65 },
      to: { x: 565, y: 65 },
      nodes: ["cn-1", "cn-3"],
      caption:
        "The same reading is also streamed directly into the <b>analytics pipeline</b>, in parallel, rather than being read back out of the operational database later.",
    },
    {
      line: "cl-2",
      from: { x: 410, y: 95 },
      to: { x: 565, y: 95 },
      nodes: ["cn-2", "cn-3"],
      caption:
        "A clinician's dashboard query hits the analytics pipeline, not the operational database — so a heavy 90-day trend report can't slow down live device ingestion.",
    },
  ];
  window.playDiagram({
    button: "cachePlayBtn",
    pulse: "cachePulse",
    caption: "cacheCaption",
    rest: DEFAULT_CAPTION,
    steps: steps,
  });
})();
