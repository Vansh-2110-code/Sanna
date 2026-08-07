/**
 * SANNA INNOVATIONS — Neural Network Background (Innovation Lab)
 * Animated nodes connected by glowing lines, pulsing with burgundy/red
 */
(function () {
  'use strict';

  var canvas = document.getElementById('neural-canvas');
  if (!canvas) return;

  var ctx  = canvas.getContext('2d');
  var W, H, nodes = [], t = 0;
  var NODE_COUNT = 45;
  var MAX_DIST   = 175;

  function NNode() { this.init(); }
  NNode.prototype.init = function () {
    this.x     = Math.random() * W;
    this.y     = Math.random() * H;
    this.vx    = (Math.random() - 0.5) * 0.4;
    this.vy    = (Math.random() - 0.5) * 0.4;
    this.phase = Math.random() * Math.PI * 2;
    this.r     = Math.random() * 2.5 + 1.5;
    this.type  = Math.random() > 0.7 ? 'accent' : 'burgundy';
  };
  NNode.prototype.update = function () {
    this.x += this.vx;
    this.y += this.vy;
    if (this.x < 0 || this.x > W) this.vx *= -1;
    if (this.y < 0 || this.y > H) this.vy *= -1;
    this.x = Math.max(0, Math.min(W, this.x));
    this.y = Math.max(0, Math.min(H, this.y));
  };
  NNode.prototype.draw = function () {
    var pulse = 0.55 + 0.45 * Math.sin(t * 2.5 + this.phase);
    var color = this.type === 'burgundy' ? ('rgba(169,20,20,' + (0.7 * pulse) + ')')
                                         : ('rgba(200,16,46,'  + (0.5 * pulse) + ')');
    ctx.save();
    ctx.beginPath();
    ctx.arc(this.x, this.y, this.r * (0.8 + 0.2 * pulse), 0, Math.PI * 2);
    ctx.fillStyle   = color;
    ctx.shadowBlur  = 10 * pulse;
    ctx.shadowColor = this.type === 'burgundy' ? '#a91414' : '#c8102e';
    ctx.fill();
    ctx.restore();
  };

  function init() {
    var parent = canvas.parentElement;
    W = canvas.width  = parent.offsetWidth  || 600;
    H = canvas.height = parent.offsetHeight || 400;
    nodes = [];
    for (var i = 0; i < NODE_COUNT; i++) {
      nodes.push(new NNode());
    }
  }

  function drawConnections() {
    for (var i = 0; i < nodes.length; i++) {
      for (var j = i + 1; j < nodes.length; j++) {
        var dx = nodes[i].x - nodes[j].x;
        var dy = nodes[i].y - nodes[j].y;
        var d  = Math.sqrt(dx * dx + dy * dy);
        if (d < MAX_DIST) {
          var alpha = (1 - d / MAX_DIST) * 0.28;
          var grd   = ctx.createLinearGradient(nodes[i].x, nodes[i].y, nodes[j].x, nodes[j].y);
          grd.addColorStop(0, 'rgba(169, 20, 20,' + alpha + ')');
          grd.addColorStop(1, 'rgba(200, 16, 46,'  + (alpha * 0.5) + ')');
          ctx.beginPath();
          ctx.moveTo(nodes[i].x, nodes[i].y);
          ctx.lineTo(nodes[j].x, nodes[j].y);
          ctx.strokeStyle = grd;
          ctx.lineWidth   = 0.7;
          ctx.stroke();
        }
      }
    }
  }

  function loop() {
    ctx.clearRect(0, 0, W, H);
    nodes.forEach(function (n) { n.update(); n.draw(); });
    drawConnections();
    t += 0.02;
    requestAnimationFrame(loop);
  }

  init();
  loop();

  var resizeTO;
  window.addEventListener('resize', function () {
    clearTimeout(resizeTO);
    resizeTO = setTimeout(init, 150);
  });
})();
