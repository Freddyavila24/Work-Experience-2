import React, { useEffect, useState } from "react";
import { useOutletContext } from "react-router-dom";
import PageHeader from "../components/PageHeader";
import ActivityFeed from "./activity/ActivityFeed";
import { EVENT_TYPES } from "./activity/eventTypes";
import { formatNumber } from "../utils/format";

export default function ActivityPage() {
  const { api, account } = useOutletContext();
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [density, setDensity] = useState("comfortable");

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    api.get("/api/activity").then((data) => {
      if (cancelled) return;
      setEvents(data);
      setLoading(false);
    });
    return () => {
      cancelled = true;
    };
  }, [account]);

  const countsByType = {};
  for (const event of events) {
    countsByType[event.type] = (countsByType[event.type] || 0) + 1;
  }

  return (
    <div className="page">
      <PageHeader
        title="Activity"
        subtitle={
          loading
            ? "Loading…"
            : `${formatNumber(events.length)} events in the last 90 days`
        }
        actions={
          <div className="segmented">
            <button
              type="button"
              className={`segmented__option ${density === "comfortable" ? "is-active" : ""}`}
              onClick={() => setDensity("comfortable")}
            >
              Comfortable
            </button>
            <button
              type="button"
              className={`segmented__option ${density === "compact" ? "is-active" : ""}`}
              onClick={() => setDensity("compact")}
            >
              Compact
            </button>
          </div>
        }
      />

      <div className="strip">
        {EVENT_TYPES.map((entry) => (
          <div className="strip__item" key={entry.type}>
            <span
              className={`strip__dot strip__dot--${entry.type}`}
              aria-hidden="true"
            />
            <span className="strip__label">{entry.label}</span>
            <span className="strip__value">
              {formatNumber(countsByType[entry.type] || 0)}
            </span>
          </div>
        ))}
      </div>

      <ActivityFeed
        events={events}
        compact={density === "compact"}
        total={events.length}
        loading={loading}
      />
    </div>
  );
}
