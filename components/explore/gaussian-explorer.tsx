"use client";

import { useId, useState } from "react";

export function GaussianExplorer() {
  const [mean, setMean] = useState(0);
  const [deviation, setDeviation] = useState(1);
  const titleId = useId();
  const points = Array.from({ length: 101 }, (_, index) => {
    const x = -5 + (index / 100) * 10;
    const px = 48 + index * 6.64;
    const z = (x - mean) / deviation;
    const py = 232 - 170 * Math.exp(-0.5 * z * z);
    return `${index === 0 ? "M" : "L"} ${px.toFixed(2)} ${py.toFixed(2)}`;
  }).join(" ");
  const meanX = 48 + ((mean + 5) / 10) * 664;

  return (
    <section className="explorer-card" aria-labelledby={titleId}>
      <div className="explorer-card-heading">
        <div>
          <p className="section-kicker">Interactive demonstration</p>
          <h2 id={titleId}>The normal distribution</h2>
        </div>
        <span className="explorer-status">Probability · Statistics</span>
      </div>
      <p className="explorer-description">
        Adjust the mean and standard deviation to see how they change the
        location and spread of a Gaussian distribution.
      </p>
      <div className="explorer-plot">
        <svg
          viewBox="0 0 760 280"
          role="img"
          aria-label={`Normal distribution with mean ${mean.toFixed(1)} and standard deviation ${deviation.toFixed(1)}`}
        >
          <line className="explorer-axis" x1="48" x2="712" y1="232" y2="232" />
          <line className="explorer-gridline" x1="48" x2="712" y1="147" y2="147" />
          <path
            d={`${points} L 712 232 L 48 232 Z`}
            className="explorer-area"
          />
          <path d={points} className="explorer-curve" />
          <line
            className="explorer-mean"
            x1={meanX}
            x2={meanX}
            y1="48"
            y2="232"
          />
          {[-5, -2.5, 0, 2.5, 5].map((tick) => {
            const x = 48 + ((tick + 5) / 10) * 664;
            return (
              <g key={tick}>
                <line className="explorer-axis" x1={x} x2={x} y1="232" y2="238" />
                <text className="explorer-tick" x={x} y="258" textAnchor="middle">
                  {tick}
                </text>
              </g>
            );
          })}
          <text className="explorer-label" x="48" y="28">
            Relative probability density
          </text>
          <text className="explorer-label" x="712" y="276" textAnchor="end">
            Value
          </text>
        </svg>
      </div>
      <div className="explorer-controls">
        <label>
          <span>
            Mean (μ) <output>{mean.toFixed(1)}</output>
          </span>
          <input
            type="range"
            min="-3"
            max="3"
            step="0.1"
            value={mean}
            onChange={(event) => setMean(Number(event.target.value))}
          />
        </label>
        <label>
          <span>
            Standard deviation (σ) <output>{deviation.toFixed(1)}</output>
          </span>
          <input
            type="range"
            min="0.4"
            max="2.5"
            step="0.1"
            value={deviation}
            onChange={(event) => setDeviation(Number(event.target.value))}
          />
        </label>
      </div>
      <p className="explorer-note">
        The mean sets the center; the standard deviation controls how broadly
        values are distributed. The vertical marker shows the mean.
      </p>
    </section>
  );
}
