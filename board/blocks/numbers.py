"""Numbers and labels as plain text."""

_SYMBOLS = {"USD": "$", "EUR": "€", "GBP": "£", "INR": "₹", "JPY": "¥"}


def words(value: object) -> str:
    """A value on one line, with control characters and line breaks turned into spaces."""
    return " ".join("".join(c if c.isprintable() else " " for c in str(value)).split())


def number(value: float, kind: str | None = None, currency: str | None = None) -> str:
    """(48250, "currency", "USD") → "$48,250";  (-3.1, "percent") → "-3.1%" """
    size = abs(value)
    digits = f"{size:,.2f}"
    digits = digits[:-3] if digits.endswith(".00") else digits if kind == "currency" else digits.rstrip("0")
    if size and float(digits.replace(",", "")) == 0:
        digits = f"{size:g}"
    sign = "-" if value < 0 else ""
    if kind == "percent":
        return f"{sign}{digits}%"
    if kind == "currency" and currency:
        return f"{sign}{_SYMBOLS[currency]}{digits}" if currency in _SYMBOLS else f"{sign}{currency} {digits}"
    return f"{sign}{digits}"
