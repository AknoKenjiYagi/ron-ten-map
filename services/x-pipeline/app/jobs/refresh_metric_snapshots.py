from app.bootstrap import build_collection_service


async def run() -> None:
    service = build_collection_service()
    await service.run_once(source="refresh_metric_snapshots")
