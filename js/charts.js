window.SprintFlow = window.SprintFlow || {};

(function (ns) {
  "use strict";

  function prepareCanvas(canvas, logicalWidth, logicalHeight) {
    const dpr = window.devicePixelRatio || 1;
    canvas.width = logicalWidth * dpr;
    canvas.height = logicalHeight * dpr;
    canvas.style.width = logicalWidth + "px";
    canvas.style.height = logicalHeight + "px";
    const ctx = canvas.getContext("2d");
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, logicalWidth, logicalHeight);
    return ctx;
  }

  function getCssVar(name) {
    return getComputedStyle(document.documentElement).getPropertyValue(name).trim();
  }

  ns.charts = {
    renderDonut(canvas, legendEl, tasks) {
      const size = 210;
      const ctx = prepareCanvas(canvas, size, size);
      const total = tasks.length;

      const stageCounts = ns.STAGES.map((stage) => ({
        ...stage,
        count: tasks.filter((t) => t.status === stage.id).length
      }));

      // Update legend
      legendEl.textContent = "";
      stageCounts.forEach((item) => {
        const li = document.createElement("li");
        li.className = "legend-item";

        const left = document.createElement("span");
        left.className = "legend-left";
        const swatch = document.createElement("span");
        swatch.className = "legend-swatch";
        swatch.style.backgroundColor = item.color;
        const label = document.createElement("span");
        label.textContent = item.label;
        left.append(swatch, label);

        const count = document.createElement("span");
        count.className = "legend-count";
        count.textContent = String(item.count);

        li.append(left, count);
        legendEl.appendChild(li);
      });

      const cx = size / 2;
      const cy = size / 2;
      const outerR = 82;
      const innerR = 54;

      if (total === 0) {
        ctx.beginPath();
        ctx.arc(cx, cy, outerR, 0, Math.PI * 2);
        ctx.arc(cx, cy, innerR, 0, Math.PI * 2, true);
        ctx.fillStyle = getCssVar("--border-color") || "#cbd5e1";
        ctx.fill();
      } else {
        let startAngle = -Math.PI / 2;
        stageCounts.forEach((item) => {
          if (item.count === 0) return;
          const slice = (item.count / total) * Math.PI * 2;
          ctx.beginPath();
          ctx.arc(cx, cy, outerR, startAngle, startAngle + slice);
          ctx.arc(cx, cy, innerR, startAngle + slice, startAngle, true);
          ctx.closePath();
          ctx.fillStyle = item.color;
          ctx.fill();
          startAngle += slice;
        });
      }

      // Center label
      ctx.fillStyle = getCssVar("--text-primary") || "#111827";
      ctx.font = "700 22px Inter, sans-serif";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText(String(total), cx, cy - 8);

      ctx.fillStyle = getCssVar("--text-muted") || "#6b7280";
      ctx.font = "500 11px Inter, sans-serif";
      ctx.fillText("TOTAL TASKS", cx, cy + 14);
    },

    renderBarChart(canvas, tasks) {
      const containerWidth = canvas.parentElement ? canvas.parentElement.clientWidth : 440;
      const width = Math.max(280, Math.min(520, containerWidth - 10));
      const height = 210;
      const ctx = prepareCanvas(canvas, width, height);

      const textMuted = getCssVar("--text-muted") || "#6b7280";
      const textPrimary = getCssVar("--text-primary") || "#111827";
      const borderCol = getCssVar("--border-color") || "#dce3ee";

      const domainStats = ns.DOMAINS.map((domain) => {
        const domainTasks = tasks.filter((t) => t.category === domain);
        const totalPts = domainTasks.reduce((sum, t) => sum + Number(t.points || 0), 0);
        const donePts = domainTasks
          .filter((t) => t.status === "done")
          .reduce((sum, t) => sum + Number(t.points || 0), 0);
        return { domain, totalPts, donePts };
      });

      const maxPts = Math.max(5, ...domainStats.map((d) => d.totalPts));
      const pad = { top: 24, right: 16, bottom: 32, left: 34 };
      const plotW = width - pad.left - pad.right;
      const plotH = height - pad.top - pad.bottom;

      // Grid lines
      ctx.strokeStyle = borderCol;
      ctx.lineWidth = 1;
      ctx.font = "500 11px Inter, sans-serif";
      ctx.fillStyle = textMuted;
      ctx.textAlign = "right";
      ctx.textBaseline = "middle";

      const steps = 4;
      for (let i = 0; i <= steps; i++) {
        const y = pad.top + (plotH * i) / steps;
        const val = Math.round(maxPts - (maxPts * i) / steps);
        ctx.beginPath();
        ctx.moveTo(pad.left, y);
        ctx.lineTo(width - pad.right, y);
        ctx.stroke();
        ctx.fillText(String(val), pad.left - 8, y);
      }

      // Bars
      const slotW = plotW / domainStats.length;
      const barW = Math.min(36, slotW * 0.52);

      domainStats.forEach((stat, idx) => {
        const x = pad.left + idx * slotW + (slotW - barW) / 2;
        const totalH = (stat.totalPts / maxPts) * plotH;
        const doneH = (stat.donePts / maxPts) * plotH;
        const yTotal = pad.top + plotH - totalH;
        const yDone = pad.top + plotH - doneH;

        // Planned points bar
        if (totalH > 0) {
          ctx.fillStyle = "rgba(37, 99, 235, 0.25)";
          ctx.beginPath();
          ctx.roundRect(x, yTotal, barW, totalH, [6, 6, 0, 0]);
          ctx.fill();
        }

        // Completed points overlay bar
        if (doneH > 0) {
          ctx.fillStyle = "#10b981";
          ctx.beginPath();
          ctx.roundRect(x, yDone, barW, doneH, [doneH === totalH ? 6 : 0, doneH === totalH ? 6 : 0, 0, 0]);
          ctx.fill();
        }

        // Value label above bar
        ctx.fillStyle = textPrimary;
        ctx.font = "600 11px JetBrains Mono, monospace";
        ctx.textAlign = "center";
        ctx.textBaseline = "bottom";
        ctx.fillText(stat.donePts + "/" + stat.totalPts, x + barW / 2, yTotal - 4);

        // X-axis label
        ctx.fillStyle = textMuted;
        ctx.font = "500 11px Inter, sans-serif";
        ctx.textBaseline = "top";
        ctx.fillText(stat.domain, x + barW / 2, pad.top + plotH + 8);
      });
    }
  };
})(window.SprintFlow);
