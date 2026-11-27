# Original website (UI reference)

Original Come app: https://web-in.comewindnet.com

Login is mobile number + OTP. To compare screens with our app:

1. `pip install playwright && playwright install chromium`
2. `python3 scripts/reference_login.py` – a phone-size browser opens; enter the number, get the OTP, log in, then press Enter. The login is saved.
3. Next time: `python3 scripts/reference_login.py /some/page` opens directly, already logged in.

If the OTP login expires, delete `.reference-session.json` and run step 2 again.
