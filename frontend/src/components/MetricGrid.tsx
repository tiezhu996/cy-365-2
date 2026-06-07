import { useState } from "react";
import type { KpiItem } from "../types";
import { KpiTrendModal } from "./KpiTrendModal";

interface MetricGridProps {
  items: KpiItem[];
}

export function MetricGrid({ items }: MetricGridProps) {
  const [openModal, setOpenModal] = useState<string | null>(null);

  const handleCardClick = (label: string) => {
    setOpenModal(label);
  };

  const handleCloseModal = () => {
    setOpenModal(null);
  };

  const activeItem = items.find((item) => item.label === openModal);

  return (
    <>
      <section className="metric-grid" aria-label="关键指标">
        {items.map((item) => (
          <article
            className="metric-card metric-card-clickable"
            key={item.label}
            onClick={() => handleCardClick(item.label)}
            role="button"
            tabIndex={0}
            onKeyDown={(e) => {
              if (e.key === "Enter" || e.key === " ") {
                e.preventDefault();
                handleCardClick(item.label);
              }
            }}
            aria-label={`${item.label}，点击查看近七日走势`}
          >
            <span>{item.label}</span>
            <strong className="metric-value">{item.value}</strong>
            <small>{item.trend}</small>
          </article>
        ))}
      </section>

      {activeItem && (
        <KpiTrendModal
          open={openModal === activeItem.label}
          label={activeItem.label}
          tone={activeItem.tone}
          onClose={handleCloseModal}
        />
      )}
    </>
  );
}
