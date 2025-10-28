function lerp(a, b, t) {
  return a + (b - a) * t;
}

function hexToRgb(hex) {
  const bigint = parseInt(hex.slice(1), 16);
  return [(bigint >> 16) & 255, (bigint >> 8) & 255, bigint & 255];
}

function rgbToHex(r, g, b) {
  return `#${[r, g, b].map(x => {
    const hex = Math.round(x).toString(16);
    return hex.length === 1 ? '0' + hex : hex;
  }).join('')}`;
}

function gradientColor(percent) {
  const colors = ['#2ecc71', '#f1c40f', '#e74c3c'];

  let t;
  let start, end;

  if (percent <= 50) {
    // first half: green → yellow
    t = percent / 50;
    [start, end] = [colors[0], colors[1]];
  } else {
    // second half: yellow → red
    t = (percent - 50) / 50;
    [start, end] = [colors[1], colors[2]];
  }

  const [r1, g1, b1] = hexToRgb(start);
  const [r2, g2, b2] = hexToRgb(end);

  const r = lerp(r1, r2, t);
  const g = lerp(g1, g2, t);
  const b = lerp(b1, b2, t);

  return rgbToHex(r, g, b);
}

document.addEventListener("DOMContentLoaded", async () => {
  const ctx = document.getElementById("heatmap");
  if (!ctx) return;

  try {
    const period = "MONTH";
    // const period = "EVERYTHING"; // FIXME: just for testing

    const res = await fetch("https://mapall.space/heatmap/json.php?id=Chaosdorf&period=" + period);
    const data = await res.json();


    console.log(data);

    const raumstatusSpan = document.getElementById("raumstatus");
    raumstatusSpan.textContent = data["space-state"];
    raumstatusSpan.className = "space-" + data["space-state"];

    const heatmapDiv = document.getElementById("heatmap");

    const weekday = new Date().getDay();
    const now = new Date();
    const hours = now.getHours();

    console.log(weekday, hours);


    // remove averages from data (25th entry)
    let dataWithoutAvg = {};
    Object.keys(data.data).forEach(key => {
      dataWithoutAvg[key] = data.data[key].filter((_, index) => index !== 24).map(x => parseFloat(x));
    });

    const nextEightHours = Object.keys(dataWithoutAvg).reduce((acc, key) => {
      if ((weekday + 1).toString() === key) {
        acc.push(...dataWithoutAvg[key].slice(hours, hours + 8 - acc.length));
      }

      console.log(weekday+2 % 7);


      if (acc.length < 8 && parseInt(key) == ((weekday + 2) % 7)) {
        acc.push(...dataWithoutAvg[key].slice(0, 8 - acc.length));
      }

      return acc;
    }, []);

    console.log(nextEightHours);

    // add eight divs to heatmapDiv
    nextEightHours.forEach((value, index) => {
      const hourDiv = document.createElement("div");
      hourDiv.className = "heatmap-hour";

      const squareDiv = document.createElement("div");
      squareDiv.className = "heatmap-square";
      squareDiv.style.backgroundColor = gradientColor(100 - (value * 100));
      squareDiv.title = `Hour ${(hours + index) % 24}: ${(value * 100).toFixed(2)}% busy`;

      const percentageSpan = document.createElement("span");
      percentageSpan.className = "heatmap-percentage";
      percentageSpan.textContent = `${(value * 100).toFixed(0)} %`;

      squareDiv.appendChild(percentageSpan);

      hourDiv.append(squareDiv);

      const labelP = document.createElement("p");
      labelP.className = "heatmap-label";

      if (index == 0) {
        labelP.textContent = "Now";
      } else {
        labelP.textContent = (hours + index) % 24;
      }

      hourDiv.appendChild(labelP);

      heatmapDiv.appendChild(hourDiv);
    });
  } catch (err) {
    console.error("Heatmap plugin error:", err);
  }
});

