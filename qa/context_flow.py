"""Offline and live smoke tests for the bilingual context exercise. No wallet required."""
from pathlib import Path
import json
import sys
from playwright.sync_api import sync_playwright, expect


def exercise(browser, link, width, lang, folder):
    context = browser.new_context(viewport={'width':width, 'height':840}, reduced_motion='reduce')
    page = context.new_page()
    page.set_default_timeout(4800)
    errors, traffic, checks = [], [], []
    page.on('pageerror', lambda e: errors.append(str(e)))
    page.on('console', lambda m: errors.append(m.text[:100]) if m.type=='error' else None)
    page.on('request', lambda req: traffic.append(req.url))
    if link.startswith('file:'):
        context.set_offline(True)
    page.goto(link,wait_until='load',timeout=25000)
    page.evaluate('document.fonts.ready')
    context.set_offline(True)
    start = len(traffic)
    loc = page.locator
    name = f'{lang}-{width}'
    def check(tag, number=None):
        assert not errors, (tag, errors)
        assert 'undefined' not in loc('main').inner_text(), tag
        assert loc('main h1').count()==1
        assert loc('nav [aria-current=page]').count()==1
        assert page.evaluate('document.documentElement.scrollWidth <= innerWidth'), (tag,width)
        if number is not None:
            expect(loc('#fit-number')).to_have_text(f'{number}/8')
            expect(loc('.requests tbody tr')).to_have_count(8)
            expect(loc('.requests .fits')).to_have_count(number)
            expect(loc('main input,main textarea')).to_have_count(0)
            assert all(x not in loc('#draft-copy').inner_text() for x in ['Mai','48','USDT','0x'])
        checks.append(tag)
    def shot(tag):
        if folder and width in [320,390,1280]:
            page.screenshot(path=folder/f'{name}-{tag}.png',full_page=True,caret='initial')
    def press(id,key='Enter'):
        btn=loc('#clue-'+id)
        btn.focus()
        page.keyboard.press(key)
    if lang=='vi':
        page.click('#lang')
    check('start')
    page.click('main [href="#context"]')
    expect(loc('.contextLab')).to_be_visible()
    check('all',1)
    shot('initial')
    press('group')
    expect(loc('.decision.revise')).to_be_focused()
    check('too precise',1)
    press('2','Space')
    expect(loc('#clue-2')).to_be_focused()
    check('without time',2)
    press('group')
    expect(loc('.decision.revise')).to_be_visible()
    check('extra',2)
    press('1')
    check('category only',4)
    press('group')
    expect(loc('.decision.ok')).to_be_visible()
    expect(loc('.first-clues li').nth(1)).to_contain_text('1/8')
    expect(loc('#decision strong')).to_have_text('Tin nhóm đạt yêu cầu bài tập' if lang=='vi' else 'Group note meets the exercise goal')
    check('A corrected',4)
    shot('corrected')
    note=loc('#draft-copy').inner_text()
    press('switch')
    expect(loc('#draft-copy')).to_have_text(note)
    check('same sentence B',1)
    expect(loc('#same-words span').nth(0)).to_contain_text('4/8')
    expect(loc('#same-words .current')).to_contain_text('1/8')
    expect(loc('#announce')).to_contain_text('4/8')
    check('compare both weeks',1)
    press('group')
    expect(loc('.decision.revise')).to_contain_text('B06')
    check('unique B',1)
    press('private')
    expect(loc('.decision.ok')).to_be_focused()
    expect(loc('#decision strong')).to_have_text('Tuần này nên nhắn riêng' if lang=='vi' else 'Private reply fits this week')
    check('B private',1)
    expect(loc('.first-clues li').nth(2)).to_contain_text('Nhóm' if lang=='vi' else 'Group')
    check('first choice survives correction',1)
    page.click('#lang')
    expect(loc('.decision.ok')).to_contain_text('B06')
    expect(loc('#clue-0')).to_have_attribute('aria-pressed','true')
    check('translate B',1)
    page.click('#lang')
    expect(loc('html')).to_have_attribute('lang',lang)
    shot('week-b')
    check('translate back',1)
    if folder and width in [320,1280]:
        page.pdf(path=folder/f'{name}.pdf',format='A4',margin={k:'12mm' for k in ['left','top','right','bottom']})
    press('0')
    check('none',8)
    expect(loc('#same-words span')).to_have_count(2)
    assert all('8/8' in row for row in loc('#same-words span').all_inner_texts())
    expect(loc('#decision')).to_have_count(0)
    expect(loc('.first-clues li').nth(2)).to_contain_text('1/8')
    check('compare without clues',8)
    press('switch')
    press('group')
    expect(loc('.decision.revise')).to_be_visible()
    check('no category',8)
    press('restart')
    check('reset',1)
    expect(loc('#clue-switch')).to_be_focused()
    expect(loc('#clue-switch')).to_be_in_viewport()
    expect(loc('#same-words')).to_have_count(0)
    check('reset focus',1)
    expect(loc('.first-clues')).not_to_contain_text('/8')
    for i in [2,1]:
        page.click(f'#clue-{i}')
    page.click('#clue-group')
    check('group on first try',4)
    page.click('#clue-switch')
    page.click('#clue-private')
    expect(loc('.first-clues li').nth(1)).to_contain_text('4/8')
    expect(loc('.first-clues li').nth(2)).to_contain_text('1/8')
    check('private on first try',1)
    page.click('nav [href="#check"]')
    expect(loc('#known')).to_have_value('')
    page.click('#sample-replaced')
    original=loc('#known').input_value()
    assert original
    page.go_back()
    expect(loc('.contextLab')).to_be_visible()
    expect(loc('.first-clues')).not_to_contain_text('/8')
    assert original not in loc('body').inner_text()
    check('back resets',1)
    page.go_forward()
    expect(loc('#known')).to_have_value('')
    check('address cleared')
    assert traffic[start:]==[], traffic[start:]
    assert not errors
    context.close()
    return {'width':width,'language':lang,'checks':len(checks),'requests_after_load':0}


if __name__=='__main__':
    link = sys.argv[1] if len(sys.argv)>1 and sys.argv[1]!='offline' else (Path(__file__).resolve().parents[1]/'docs/index.html').as_uri()
    folder=Path(sys.argv[2]) if len(sys.argv)>2 else None
    if folder:
        folder.mkdir(parents=True,exist_ok=True)
    with sync_playwright() as pw:
        browser=pw.chromium.launch()
        try:
            for width in (1280,320,390,768,930,931,1440):
                for lang in ('vi','en'):
                    print(json.dumps(exercise(browser,link,width,lang,folder)),flush=True)
        finally:
            browser.close()
