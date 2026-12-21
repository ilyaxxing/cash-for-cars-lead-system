"""Production and owner flows for installations using the RU questionnaire."""

from datetime import UTC, datetime, timedelta

import pytest
from sqlalchemy import select

from app.db.models import Lead, Note, Photo
from app.db.session import create_session_factory
from app.services import retention
from app.web.privacy import PolicyError, check_policy
from tests.conftest import make_settings, sign_in
from tests.test_answers import UP_TO_CONTACT
from tests.test_config import PRODUCTION
from tests.test_countries import demo_of, settings_of
from tests.test_owner_api import PASSWORD
from tests.test_retention import FlakyStorage
from tests.test_seller_api import jpeg, upload


def test_ru_operator_required():
    config = {**PRODUCTION, **settings_of("ru")}
    with pytest.raises(PolicyError, match="OPERATOR_ADDRESS"):
        check_policy(make_settings(**config), "RU")
    config["operator_address"] = "Example"
    with pytest.raises(PolicyError, match="POLICY_EFFECTIVE_DATE"):
        check_policy(make_settings(**config), "RU")
    check_policy(make_settings(**config, policy_effective_date="2026-12-01"), "RU")


@pytest.fixture
async def ru(client_for, tmp_path, clean_db):
    return client_for(
        **settings_of("ru"),
        owner_password=PASSWORD,
        secret_key="k" * 40,
        operator_name="Example",
        operator_email="owner@example.com",
        local_storage_dir=tmp_path,
    )


async def issue(client):
    config = (await client.get("/api/config")).json()
    answers = {**UP_TO_CONTACT, "phone": demo_of("ru")["phones"][0]}
    body = {"answers": answers, "consent_revision": config["consentRevision"], "consent": True}
    response = await client.post("/api/leads", json=body)
    assert response.status_code == 201, response.text
    return response.json()


async def test_ru_consent(ru, session):
    config = (await ru.get("/api/config")).json()
    assert "Example" in (await ru.get("/consent")).text
    assert "separate-consent" not in (await ru.get("/privacy")).text
    for extra in (
        {},
        {"consent": True, "consent_revision": "old"},
        {"consent": False, "consent_revision": config["consentRevision"]},
    ):
        assert (await ru.post("/api/leads", json={"answers": {}, **extra})).status_code == 409
    assert not await session.scalar(select(Lead))
    await issue(ru)
    evidence = await session.scalar(select(Lead.consent_record))
    assert evidence["revision"] == config["consentRevision"]
    assert evidence["accepted_at"] and evidence["operator"] == "Example"
    assert evidence["consent"] != evidence["policy"]


async def test_ru_request(ru, session):
    created = await issue(ru)
    key = created["id"]
    headers = {"Authorization": "Bearer " + created["token"]}
    assert (await upload(ru, key, headers, jpeg())).status_code == 201
    url = f"/api/owner/leads/{key}"
    assert (await ru.delete(url + "/personal")).status_code == 401
    await sign_in(ru, PASSWORD)
    note = (await ru.post(url + "/notes", json={"text": "Example"})).json()
    await ru.delete(url + "/notes/" + str(note["id"]))
    for _ in range(2):
        assert (await ru.delete(url + "/personal")).status_code == 204
    assert (await ru.get(f"/api/leads/{key}", headers=headers)).status_code == 404
    assert (await ru.post(url + "/notes", json={"text": "Test"})).status_code == 404
    lead = await session.get(Lead, key)
    assert lead.erasure_record["completed"] and lead.purged_at
    assert not (lead.answers or lead.phone or lead.name or lead.make or lead.model)
    assert not await session.scalar(select(Note))
    assert not await session.scalar(select(Photo))


@pytest.mark.parametrize(("status", "days"), [("new", 91), ("bought", 30)])
async def test_ru_expiry(ru, clean_db, session, status, days):
    key = (await issue(ru))["id"]
    state = ru._transport.app.state
    lead = await session.get(Lead, key)
    now = datetime.now(UTC)
    lead.status = status
    if status == "bought":
        lead.closed_at = now
    lead.updated_at = now
    await session.commit()

    async def run(age):
        return await retention.purge_expired(
            create_session_factory(clean_db), state.preset, state.storage, now + timedelta(days=age)
        )

    assert (await run(days - 2)).leads == 0
    assert (await run(days)).leads == 1
    assert (await run(days + 1)).leads == 0


async def test_ru_unavailable_storage(ru, session, clean_db):
    created = await issue(ru)
    key = created["id"]
    headers = {"Authorization": "Bearer " + created["token"]}
    assert (await upload(ru, key, headers, jpeg())).status_code == 201
    state = ru._transport.app.state
    photo = await session.scalar(select(Photo))
    original = state.storage
    state.storage = FlakyStorage(original.root, failing={photo.key})
    await sign_in(ru, PASSWORD)
    url = f"/api/owner/leads/{key}"
    assert (await ru.delete(url + "/personal")).status_code == 503
    detail = (await ru.get(url)).json()
    assert detail["erasing"] and not detail["photos"] and not detail["purgedAt"]
    assert (await ru.get(f"/api/owner/photos/{photo.id}/full")).status_code == 404
    result = await retention.purge_expired(create_session_factory(clean_db), state.preset, original)
    assert result.leads == 1
    lead = await session.get(Lead, key)
    assert lead.erasure_record["reason"] == "request"
    assert lead.erasure_record["remaining_photos"] == 0 and lead.purged_at
