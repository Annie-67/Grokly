from motor.motor_asyncio import AsyncIOMotorClient
import os
from urllib.parse import urlparse, parse_qsl, urlencode, urlunparse

client = None
db = None

def _build_candidate_uris(base_uri: str, db_name: str):
    """
    Return URI variants that commonly fix Atlas auth mismatches.
    Keeps the original URI first.
    """
    candidates = [base_uri]
    parsed = urlparse(base_uri)
    query = dict(parse_qsl(parsed.query, keep_blank_values=True))

    # If no DB is specified in URI path, add one.
    if parsed.path in ("", "/"):
        uri_with_db = urlunparse(
            parsed._replace(path=f"/{db_name}", query=urlencode(query))
        )
        candidates.append(uri_with_db)
        parsed = urlparse(uri_with_db)

    # Atlas users are often created in admin auth DB.
    query_with_admin = dict(parse_qsl(parsed.query, keep_blank_values=True))
    if query_with_admin.get("authSource") != "admin":
        query_with_admin["authSource"] = "admin"
        uri_with_auth_source = urlunparse(
            parsed._replace(query=urlencode(query_with_admin))
        )
        candidates.append(uri_with_auth_source)

    # Deduplicate while preserving order.
    seen = set()
    unique = []
    for uri in candidates:
        if uri not in seen:
            seen.add(uri)
            unique.append(uri)
    return unique

async def connect_db():
    global client, db
    mongo_uri = os.getenv("MONGODB_URI")
    db_name = os.getenv("MONGODB_DB", "grokly")

    if not mongo_uri:
        raise RuntimeError("MONGODB_URI is not set")

    last_error = None
    for candidate_uri in _build_candidate_uris(mongo_uri, db_name):
        try:
            candidate_client = AsyncIOMotorClient(
                candidate_uri,
                serverSelectionTimeoutMS=5000
            )
            # Verify cluster reachability.
            await candidate_client.admin.command("ping")
            # Verify credentials are valid for the configured application DB.
            await candidate_client[db_name].list_collection_names()
            client = candidate_client
            db = client[db_name]
            print("Connected to MongoDB")
            return
        except Exception as exc:
            last_error = exc

    raise RuntimeError(
        "MongoDB connection failed. Check MONGODB_URI credentials "
        f"and Atlas DB user permissions for '{db_name}'. Last error: {last_error}"
    )

async def close_db():
    global client
    if client:
        client.close()

def get_db():
    return db
