/* The play button on the hand-drawn case-study diagrams: lights one hop at a time.
   Each *-diagram.js passes its element ids, resting caption, and steps. */
window.playDiagram = function ({ button, pulse: pulseId, caption: captionId, rest, steps }) {
  var reduceMotion = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var pulse = document.getElementById(pulseId);
  var caption = document.getElementById(captionId);
  var playing = false;

  function light(step, on) {
    [step.line].concat(step.nodes).forEach(function (id) {
      document.getElementById(id).classList.toggle("active", on);
    });
  }

  function movePulse(from, to, done) {
    function at(p) {
      pulse.setAttribute("cx", from.x + (to.x - from.x) * p);
      pulse.setAttribute("cy", from.y + (to.y - from.y) * p);
    }
    if (reduceMotion) {
      at(1);
      done();
      return;
    }
    at(0);
    pulse.style.opacity = 1;
    var t0 = null;
    requestAnimationFrame(function frame(ts) {
      if (!t0) t0 = ts;
      var p = Math.min((ts - t0) / 600, 1);
      at(p);
      if (p < 1) requestAnimationFrame(frame);
      else done();
    });
  }

  function show(i) {
    if (i >= steps.length) {
      playing = false;
      pulse.style.opacity = 0;
      caption.innerHTML = rest;
      return;
    }
    var step = steps[i];
    light(step, true);
    caption.innerHTML = step.caption; // fixed text from the diagram script
    movePulse(step.from, step.to, function () {
      setTimeout(function () {
        light(step, false);
        show(i + 1);
      }, reduceMotion ? 250 : 550);
    });
  }

  document.getElementById(button).addEventListener("click", function () {
    if (playing) return;
    playing = true;
    show(0);
  });
};
