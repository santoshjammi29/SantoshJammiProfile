"""Tenant-scoped freshness and volume indicators for synthetic schedules."""
from dataclasses import dataclass


@dataclass(frozen=True)
class Run:
    tenant: str
    pipeline: str
    scheduled_minute: int
    finished_minute: int
    rows: int


def assess(schedule, runs, tenant, pipeline, now, deadline, minimum_rows):
    if any(type(value) is not int or value < 0 for value in (now, deadline, minimum_rows)):
        raise ValueError("Clock, deadline and volume must be nonnegative integers")
    due = sorted({slot for slot in schedule if slot + deadline <= now})
    attempts = {}
    first = {}
    for run in runs:
        if (run.tenant, run.pipeline) != (tenant, pipeline) or run.finished_minute > now:
            continue
        if run.finished_minute < run.scheduled_minute or run.rows < 0:
            raise ValueError("Invalid event ordering or volume")
        key = (run.scheduled_minute, run.finished_minute)
        if key in attempts and attempts[key] != run.rows:
            raise ValueError("Conflicting telemetry for one attempt")
        attempts[key] = run.rows
        previous = first.get(run.scheduled_minute)
        if previous is None or run.finished_minute < previous.finished_minute:
            first[run.scheduled_minute] = run

    alerts = []
    for slot in due:
        record = first.get(slot)
        if record is None:
            alerts.append((slot, "missing"))
            continue
        if record.finished_minute > slot + deadline:
            alerts.append((slot, "late"))
        if record.rows < minimum_rows:
            alerts.append((slot, "low_volume"))
    signals = {
        "due_runs": len(due),
        "freshness_successes": len(due) - sum(reason in {"missing", "late"} for _, reason in alerts),
        "volume_successes": len(due) - sum(reason in {"missing", "low_volume"} for _, reason in alerts),
        "alerts": alerts,
    }
    return signals


if __name__ == "__main__":
    demo = [Run("tenant-a", "sales", 0, 12, 100), Run("tenant-a", "sales", 60, 90, 5)]
    print(assess([0, 60, 120], demo, "tenant-a", "sales", 180, 15, 80))
