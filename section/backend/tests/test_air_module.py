"""Air's lifecycle, from the platform's test_modules_lifecycle.py before the sections got repos of their own."""

from tests.in_process_app import IN_PROCESS_LIFECYCLES

from sentinel_air import module as air


class TestAirModule:
    async def test_start_starts_the_squawk_watcher_and_stop_stops_it(self, monkeypatch):
        calls: list[str] = []

        async def record_stop() -> None:
            calls.append("watcher.stop")

        monkeypatch.setattr(air.watcher, "start", lambda: calls.append("watcher.start"))
        monkeypatch.setattr(air.watcher, "stop", record_stop)

        await air.lifecycle.start()
        assert calls == ["watcher.start"]

        await air.lifecycle.stop()
        assert calls == ["watcher.start", "watcher.stop"]

    def test_air_starts_after_the_radio_hub(self):
        # The watcher asks the hub where the off-grid receiver is.
        order = [module.name for module in IN_PROCESS_LIFECYCLES]

        assert order.index("radio") < order.index("air")
