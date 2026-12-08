/*
 * A horizontal swipe on a song goes to its neighbour in the book: to the left
 * for the next song, to the right for the previous one. It is a shortcut for
 * the links under the song (templates/song.html) and clicks them, so the
 * history behaves as if the link was tapped; the first and the last song have
 * only one of them.
 *
 * A song must not change by accident while it is sung, so the gesture is
 * strict. The listeners are passive: scrolling and zooming stay the browser's.
 */
(function () {
  "use strict";

  var MIN_DISTANCE = 70; // px sideways
  var MIN_SLOPE = 2; // times farther sideways than up or down, else it is a scroll
  var MAX_DURATION = 500; // ms; slower is a drag, not a swipe
  var EDGE_MARGIN = 30; // px; the edges belong to the system's back gesture
  var MAX_UNZOOMED_SCALE = 1.01; // not 1: the scale of a page zoomed back out may be inexact

  var start = null; // where and when the one finger came down

  // A finger on a zoomed page, or on a song wider than the screen (a large font),
  // pans it, and one beside selected text may be adjusting it.
  function isBusy() {
    var root = document.documentElement;
    var zoomed = window.visualViewport && window.visualViewport.scale > MAX_UNZOOMED_SCALE;
    var wide = root.scrollWidth > root.clientWidth;
    return zoomed || wide || String(window.getSelection()) !== "";
  }

  function isNearEdge(x) {
    return x < EDGE_MARGIN || x > document.documentElement.clientWidth - EDGE_MARGIN;
  }

  // The rel of the link a movement asks for, or null if it is not a swipe.
  function direction(dx, dy, duration) {
    var isSwipe = duration <= MAX_DURATION &&
      Math.abs(dx) >= MIN_DISTANCE &&
      Math.abs(dx) >= MIN_SLOPE * Math.abs(dy);
    if (!isSwipe) {
      return null;
    }
    return dx < 0 ? "next" : "prev";
  }

  function onTouchStart(event) {
    var touch = event.touches[0];
    if (event.touches.length > 1 || isNearEdge(touch.clientX) || isBusy()) {
      start = null; // a second finger also cancels the swipe of the first
      return;
    }
    start = { x: touch.clientX, y: touch.clientY, time: event.timeStamp };
  }

  function onTouchEnd(event) {
    if (!start || isBusy()) {
      return;
    }
    var touch = event.changedTouches[0];
    var rel = direction(touch.clientX - start.x, touch.clientY - start.y, event.timeStamp - start.time);
    start = null;
    var link = rel && document.querySelector('.song-neighbours a[rel="' + rel + '"]');
    if (link) {
      link.click();
    }
  }

  function onTouchCancel() {
    start = null;
  }

  document.addEventListener("touchstart", onTouchStart, { passive: true });
  document.addEventListener("touchend", onTouchEnd, { passive: true });
  document.addEventListener("touchcancel", onTouchCancel, { passive: true });
})();
