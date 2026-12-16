"""Shared market clock for GitHub and the optional macOS trigger."""
from datetime import datetime
from zoneinfo import ZoneInfo

SLOTS = {"tw": ("Asia/Taipei", 20, 15), "us": ("America/New_York", 16, 30)}


def active_slot(market, now=None):
    zone, hour, minute = SLOTS[market]
    local = (now or datetime.now(ZoneInfo("UTC"))).astimezone(ZoneInfo(zone))
    elapsed = local.hour * 60 + local.minute - hour * 60 - minute
    if local.weekday() < 5 and 0 <= elapsed < 15:
        return f"{market}-{local.date()}"
    return None


if __name__ == "__main__":
    import sys
    print(active_slot(sys.argv[1]) or "")
