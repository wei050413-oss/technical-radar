"""Validated daily entry point for GitHub Actions."""
import os
import main
from radar_clock import active_slot


def run():
    market = os.environ["WATCHLIST_MARKET"]
    slot = active_slot(market)
    if not slot:
        raise RuntimeError("Outside delivery window")
    os.environ["RADAR_SLOT"] = slot
    if not all(os.getenv(k) for k in ("LINE_CHANNEL_ACCESS_TOKEN", "LINE_USER_ID")):
        raise RuntimeError("Missing LINE configuration")
    expected = main.get_expected_price_date(market)
    if expected is None and market == "tw":
        print("TW non-trading day")
        return
    if slot != f"{market}-{expected}":
        raise RuntimeError("Unexpected closing date")
    msg = main.build_message(market)
    if not msg or f"（{main.format_report_date(expected)}）" not in msg.splitlines()[0]:
        raise RuntimeError("No confirmed close for this date")
    main.send_line_message(msg)


if __name__ == "__main__":
    run()
