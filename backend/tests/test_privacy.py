import pytest

from app.privacy import redact


@pytest.mark.parametrize(
    "text,label",
    [
        ("my aadhaar is 2345 6789 0123", "Aadhaar number"),
        ("aadhaar 234567890123", "Aadhaar number"),
        ("call me on 9876543210", "phone number"),
        ("call +91 98765 43210", "phone number"),
        ("PAN ABCDE1234F", "PAN number"),
        ("IFSC SBIN0001234", "IFSC code"),
        ("account 001234567890123", "account or ID number"),
        ("mail me at amma@example.com", "email address"),
    ],
)
def test_identifiers_are_removed(text, label):
    clean, found = redact(text)
    assert label in found
    assert "[removed" in clean


@pytest.mark.parametrize(
    "text",
    [
        "We earn about ₹1,80,000 a year",
        "family income 250000 per year",
        "she is 42 and we use 3600 units",
        "எனக்கு 45 வயது, வருமானம் ₹1.5 லட்சம்",
    ],
)
def test_eligibility_facts_are_kept(text):
    clean, found = redact(text)
    assert found == [] and clean == text
