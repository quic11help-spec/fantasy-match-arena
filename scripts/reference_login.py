"""Open the original Come website and sign in with mobile number + OTP.

Use it to compare our UI with the original app, screen by screen.

  python3 scripts/reference_login.py            # sign in once (asks number + OTP)
  python3 scripts/reference_login.py /match     # reopen any page with the saved login

The login is saved to .reference-session.json (git-ignored, never share it).
"""
import asyncio, sys
from pathlib import Path
from playwright.async_api import async_playwright

ORIGINAL_SITE = "https://web-in.comewindnet.com"
SESSION = Path(__file__).resolve().parent.parent / ".reference-session.json"
PHONE_VIEW = {"width": 384, "height": 658}

async def main() -> None:
    path = sys.argv[1] if len(sys.argv) > 1 else "/"
    async with async_playwright() as p:
        browser = await p.chromium.launch(headless=False)
        opts = {"viewport": PHONE_VIEW, "is_mobile": True}
        if SESSION.exists():
            opts["storage_state"] = str(SESSION)
        context = await browser.new_context(**opts)
        page = await context.new_page()
        await page.goto(ORIGINAL_SITE + path, wait_until="domcontentloaded")
        if not SESSION.exists():
            input("Website par mobile number daalo, OTP bhejo aur login karo. Login hone ke baad yahan Enter dabao... ")
            await context.storage_state(path=str(SESSION))
            print("Login save ho gaya:", SESSION)
        input("Dekh lo, band karne ke liye Enter dabao... ")
        await browser.close()

asyncio.run(main())
