import pytest

from app import engine

TN_MOTHER = {
    "state": "TN", "gender": "female", "age": 42, "is_head_of_family": True,
    "annual_family_income": 180000, "wet_land_acres": 0, "dry_land_acres": 1.5,
    "annual_electricity_units": 1800, "is_income_tax_payer": False,
    "is_govt_employee": False, "owns_four_wheeler": False,
}


def verdict(scheme_id, profile):
    return engine.check_scheme(scheme_id, profile)["verdict"]


def test_catalog_criteria_reference_known_fields():
    known = engine.fields()
    for scheme in engine.schemes():
        for c in scheme["criteria"]:
            for leaf in c.get("any_of", [c]):
                assert leaf["field"] in known, (scheme["id"], leaf["id"])


def test_criterion_ids_are_unique():
    ids = [leaf["id"] for s in engine.schemes() for c in s["criteria"] for leaf in [c, *c.get("any_of", [])]]
    assert len(ids) == len(set(ids))


def test_kmut_eligible():
    assert verdict("kmut", TN_MOTHER) == "eligible"


@pytest.mark.parametrize("income,expected", [(250000, "eligible"), (250001, "not_eligible")])
def test_kmut_income_boundary(income, expected):
    assert verdict("kmut", {**TN_MOTHER, "annual_family_income": income}) == expected


def test_missing_fact_is_unknown_not_no():
    profile = {k: v for k, v in TN_MOTHER.items() if k != "annual_electricity_units"}
    result = engine.check_scheme("kmut", profile)
    assert result["verdict"] == "need_more_info"
    assert result["missing_fields"] == ["annual_electricity_units"]
    assert result["questions"]


def test_one_failure_beats_unknowns():
    assert verdict("kmut", {"state": "KA"}) == "not_eligible"


def test_pmjay_any_of_age_path():
    assert verdict("pm-jay", {"age": 72}) == "eligible"


def test_pmjay_any_of_unknown_when_partial():
    assert verdict("pm-jay", {"age": 40}) == "need_more_info"


def test_pmjay_not_eligible_when_both_fail():
    assert verdict("pm-jay", {"age": 40, "secc_listed": False}) == "not_eligible"


def test_state_filtering():
    ids = {r["scheme_id"] for r in engine.check_all({"state": "KA"})}
    assert "gruha-lakshmi" in ids and "kmut" not in ids


def test_coercion_and_unknown_fields():
    clean, warnings = engine.clean_profile({"age": "45", "is_head_of_family": "yes", "aadhaar": "1234"})
    assert clean == {"age": 45, "is_head_of_family": True}
    assert any("aadhaar" in w for w in warnings)


def test_invalid_enum_dropped():
    clean, warnings = engine.clean_profile({"state": "Kerala"})
    assert clean == {} and warnings
