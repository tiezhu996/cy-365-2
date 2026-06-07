import { useEffect, useState } from "react";
import { Modal, Box, Typography, CircularProgress, IconButton } from "@mui/material";
import CloseIcon from "@mui/icons-material/Close";
import { fetchKpiTrend } from "../api/client";
import type { KpiTrendResponse } from "../types";
import { APP_THEME } from "../constants/app";

interface KpiTrendModalProps {
  open: boolean;
  label: string;
  tone: string;
  onClose: () => void;
}

const toneColors: Record<string, string> = {
  primary: APP_THEME.accent,
  warm: APP_THEME.warm,
  cool: "#4a90d9",
  neutral: "#7a7289",
};

export function KpiTrendModal({ open, label, tone, onClose }: KpiTrendModalProps) {
  const [loading, setLoading] = useState(false);
  const [data, setData] = useState<KpiTrendResponse | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!open || !label) return;

    setLoading(true);
    setError(null);
    setData(null);

    fetchKpiTrend(label)
      .then((res) => {
        if (res.error) {
          setError(res.error);
        } else {
          setData(res);
        }
      })
      .catch(() => setError("加载失败，请稍后重试"))
      .finally(() => setLoading(false));
  }, [open, label]);

  const color = toneColors[tone] || toneColors.primary;

  return (
    <Modal open={open} onClose={onClose} aria-labelledby="kpi-trend-modal-title">
      <Box className="trend-modal">
        <Box className="trend-modal-header">
          <Typography id="kpi-trend-modal-title" variant="h6" component="h2">
            {label} - 近七日走势
          </Typography>
          <IconButton
            onClick={onClose}
            size="small"
            sx={{ color: APP_THEME.ink }}
            aria-label="关闭"
          >
            <CloseIcon />
          </IconButton>
        </Box>

        <Box className="trend-modal-content">
          {loading && (
            <Box className="trend-loading">
              <CircularProgress sx={{ color }} />
            </Box>
          )}

          {error && (
            <Typography className="trend-error" color="error">
              {error}
            </Typography>
          )}

          {data && !loading && (
            <KpiTrendChart data={data} color={color} />
          )}
        </Box>
      </Box>
    </Modal>
  );
}

interface KpiTrendChartProps {
  data: KpiTrendResponse;
  color: string;
}

function KpiTrendChart({ data, color }: KpiTrendChartProps) {
  const width = 480;
  const height = 240;
  const padding = { top: 20, right: 20, bottom: 40, left: 50 };
  const chartWidth = width - padding.left - padding.right;
  const chartHeight = height - padding.top - padding.bottom;

  const { dates, values, unit } = data;
  const minVal = Math.min(...values) * 0.9;
  const maxVal = Math.max(...values) * 1.1;
  const range = maxVal - minVal || 1;

  const points = values.map((val, i) => ({
    x: padding.left + (i / (values.length - 1)) * chartWidth,
    y: padding.top + chartHeight - ((val - minVal) / range) * chartHeight,
    val,
    date: dates[i],
  }));

  const pathD = points
    .map((p, i) => `${i === 0 ? "M" : "L"} ${p.x} ${p.y}`)
    .join(" ");

  const areaD = `${pathD} L ${points[points.length - 1].x} ${padding.top + chartHeight} L ${points[0].x} ${padding.top + chartHeight} Z`;

  const yTicks = 4;
  const yTickValues = Array.from({ length: yTicks + 1 }, (_, i) => {
    return minVal + (range / yTicks) * i;
  });

  return (
    <svg viewBox={`0 0 ${width} ${height}`} className="trend-chart">
      <defs>
        <linearGradient id="areaGradient" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={color} stopOpacity="0.3" />
          <stop offset="100%" stopColor={color} stopOpacity="0.02" />
        </linearGradient>
      </defs>

      {yTickValues.map((val, i) => (
        <g key={i}>
          <line
            x1={padding.left}
            y1={padding.top + chartHeight - ((val - minVal) / range) * chartHeight}
            x2={width - padding.right}
            y2={padding.top + chartHeight - ((val - minVal) / range) * chartHeight}
            stroke="#e0dcf0"
            strokeDasharray="3,3"
          />
          <text
            x={padding.left - 8}
            y={padding.top + chartHeight - ((val - minVal) / range) * chartHeight + 4}
            textAnchor="end"
            fontSize="11"
            fill="#7a7289"
          >
            {Math.round(val)}{unit}
          </text>
        </g>
      ))}

      <path
        d={areaD}
        fill="url(#areaGradient)"
      />

      <path
        d={pathD}
        fill="none"
        stroke={color}
        strokeWidth="2.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />

      {points.map((p, i) => (
        <g key={i} className="trend-point">
          <circle
            cx={p.x}
            cy={p.y}
            r="5"
            fill={APP_THEME.paper}
            stroke={color}
            strokeWidth="2"
          />
          <circle
            cx={p.x}
            cy={p.y}
            r="2.5"
            fill={color}
          />
          <title>{`${p.date}: ${p.val}${unit}`}</title>
        </g>
      ))}

      {points.map((p, i) => (
        <text
          key={`label-${i}`}
          x={p.x}
          y={height - 18}
          textAnchor="middle"
          fontSize="11"
          fill="#7a7289"
        >
          {p.date}
        </text>
      ))}

      {points.map((p, i) => (
        <text
          key={`val-${i}`}
          x={p.x}
          y={p.y - 12}
          textAnchor="middle"
          fontSize="12"
          fontWeight="600"
          fill={color}
        >
          {p.val}{unit}
        </text>
      ))}
    </svg>
  );
}
