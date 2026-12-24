"""Exercise the reply decision from the entry URL, offline after first paint."""
from pathlib import Path
import json
import sys
from playwright.sync_api import sync_playwright, expect

def check_screen(browser, url, width, lang, folder=None):
    ctx = browser.new_context(viewport={'width': width, 'height': 800 if width > 360 else 640},
                              reduced_motion='reduce', has_touch=width < 600)
    page = ctx.new_page()
    page.set_default_timeout(5000)
    errors, requests, checks = [], [], []
    page.on('pageerror', lambda err: errors.append(str(err)))
    page.on('console', lambda msg: errors.append(msg.text[:160]) if msg.type == 'error' else None)
    page.on('request', lambda req: requests.append(req.url))
    if url.startswith('file:'):
        ctx.set_offline(True)
    page.goto(url,wait_until='load',timeout=27000)
    page.evaluate('document.fonts.ready')
    ctx.set_offline(True)
    first = len(requests)
    loc = page.locator
    def use(id, key=None):
        el = loc('#' + id)
        if key:
            el.focus()
            page.keyboard.press(key)
        elif width < 600:
            el.tap()
        else:
            el.click()
    def verify(state, shot=None):
        expect(loc('#reply-output')).to_have_attribute('data-state',state)
        active = state in ('group','private')
        expect(loc('#reply-note')).to_have_count(int(active))
        expect(loc('#reply-select')).to_have_count(int(active))
        assert not errors, errors[:3]
        assert not page.evaluate('String(getSelection())')
        assert not loc('main input,main textarea,main form').count()
        assert 'undefined' not in loc('main').inner_text()
        assert page.evaluate('document.documentElement.scrollWidth <= innerWidth')
        assert loc('main h1').count() == loc('nav [aria-current="page"]').count() == 1
        assert page.url.endswith('#reply')
        assert not page.evaluate('''() => Array.from(document.querySelectorAll('.reply-desk button,.reply-desk a, .reply-paper, .reply-rail')).some(el =>
            el.scrollWidth > el.clientWidth + 1 || el.getBoundingClientRect().left < -1 ||
            el.getBoundingClientRect().right > innerWidth + 1)'''), (width,lang,state)
        if shot and folder and width in (320,390,1280):
            page.screenshot(path=folder / f'{lang}-{width}-{shot}.png',full_page=True,caret='initial')
        checks.append(state)
    if lang == 'vi':
        use('lang')
    page.click('.practice-links [href="#reply"]')
    verify('chooseStage', 'start')
    use('rp-unchecked', 'Enter')
    verify('ledger')
    use('rp-requested')
    verify('chooseAudience')
    use('rp-none')
    verify('hold')
    use('rp-group','Space')
    verify('confirm')
    use('rp-identifiable')
    verify('narrow','one')
    use('rp-instead','Enter')
    verify('confirm')
    expect(loc('#rp-member')).to_be_focused()
    use('rp-unknown')
    verify('contact')
    use('rp-verified')
    verify('private')
    use('rp-review')
    verify('confirm')
    use('rp-group')
    use('rp-unsure')
    verify('narrow')
    use('rp-batch')
    verify('group','batch')
    original = loc('#reply-note').inner_text()
    assert ('đang xét' if lang == 'vi' else 'under review') in original
    use('reply-select','Enter')
    assert page.evaluate('String(getSelection())') == original
    use('lang')
    verify('group')
    assert loc('#reply-note').inner_text() != original
    use('lang')
    expect(loc('#reply-note')).to_have_text(original)
    use('rp-member')
    verify('confirm')
    use('rp-verified')
    verify('private','private')
    use('reply-select','Space')
    assert page.evaluate('String(getSelection())') == loc('#reply-note').inner_text()
    use('rp-processed')
    verify('confirm')
    use('rp-verified')
    verify('private')
    use('rp-group')
    verify('confirm')
    use('rp-batch')
    verify('group')
    expect(loc('#reply-note')).to_contain_text('xác nhận' if lang == 'vi' else 'confirm')
    page.emulate_media(media='print')
    expect(loc('#reply-output')).to_be_hidden()
    page.emulate_media(media='screen')
    use('rp-unchecked')
    verify('ledger')
    use('rp-requested')
    verify('chooseAudience')
    expect(loc('[data-reply="audience"][aria-pressed=true]')).to_have_count(0)
    use('rp-reset')
    verify('chooseStage')
    expect(loc('#rp-unchecked')).to_be_focused()
    expect(loc('[data-reply][aria-pressed="true"]')).to_have_count(0)
    for key in ['review','member','verified']:
        use('rp-'+key)
    verify('private')
    page.click('.reply-tools [href="#context"]')
    expect(loc('.contextLab')).to_be_visible()
    page.go_back()
    verify('chooseStage')
    page.click('nav [href="#learn"]')
    use('to-chat')
    use('to-note')
    use('progress-processed')
    page.click('.plan-link')
    verify('chooseStage')
    page.go_back()
    expect(loc('#progress-requested')).to_have_attribute('aria-pressed','true')
    assert requests[first:] == [], requests[first:][:3]
    assert not errors, errors
    ctx.close()
    return dict(width=width,language=lang,checks=len(checks),requests_after_load=0)

if __name__ == '__main__':
    url = sys.argv[1] if len(sys.argv)>1 and sys.argv[1]!='offline' else (Path(__file__).resolve().parents[1]/'docs/index.html').as_uri()
    out = Path(sys.argv[2]) if len(sys.argv)>2 else None
    if out:
        out.mkdir(parents=True,exist_ok=True)
    with sync_playwright() as pw:
        browser = pw.chromium.launch()
        try:
            for width in [1280,390,320,360,430,530,531,768,930,931,1024,1440]:
                for language in ('en','vi'):
                    print(json.dumps(check_screen(browser,url,width,language,out)),flush=True)
        finally:
            browser.close()
