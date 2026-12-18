from playwright.sync_api import sync_playwright,expect
from pathlib import Path
import json
import sys

def exercise(browser, url, width, lang, *, offline=True):
    context = browser.new_context(viewport={'width':width,'height':810},reduced_motion='reduce')
    page = context.new_page()
    page.set_default_timeout(4500)
    errors, requests = [], []
    page.on('pageerror',lambda err:errors.append(str(err)))
    page.on('console',lambda msg:errors.append(msg.text[:160]) if msg.type=='error' else None)
    page.on('request',lambda r:requests.append(r.url))
    if url.startswith('file:'):
        context.set_offline(True)
    page.goto(url, wait_until='load',timeout=25000)
    page.evaluate('document.fonts.ready')
    if offline:
        context.set_offline(True)
    begin = len(requests)
    loc = page.locator
    click = page.click
    checks = []
    def ready(label):
        assert not errors, (label, errors[:3])
        assert page.evaluate('document.documentElement.scrollWidth <= innerWidth'), (label,width)
        assert loc('main h1').count()==1
        assert loc('nav [aria-current=page]').count()==1
        checks.append(label)
    def disclosure(n):
        assert loc('#board .row').count()==4
        assert loc('#board .mask').count()==4-n
        expect(loc('#board .meter b')).to_have_text(str(n)+'/4')
    if lang=='vi':
        click('#lang')
    expect(loc('html')).to_have_attribute('lang',lang)
    ready('start')
    disclosure(0)
    for stage,n in [('deposit',3),('withdraw',3),('inside',0)]:
        click('#leg-'+stage)
        disclosure(n)
        ready(stage)
    click('#view-service')
    disclosure(4)
    ready('service')
    click('#to-chat')
    disclosure(4)
    expect(loc('#board')).to_contain_text('Mai')
    ready('screenshot')
    click('#to-note')
    disclosure(0)
    for private in ['48','Mai','USDT','Photo club']:
        expect(loc('blockquote')).not_to_contain_text(private)
        expect(loc('#board')).not_to_contain_text(private)
    ready('status')
    expected = ['Đã nhận', 'Đang xét', 'Đã xử lý'] if lang=='vi' else ['Reimbursement request received','Reimbursement under review','Reimbursement processed']
    hint = loc('#select-tip').inner_text()
    def fresh_note(stage):
        expect(loc('#progress-requested')).to_have_attribute('aria-pressed','true')
        expect(loc('#status-note')).to_contain_text(expected[0])
        expect(loc('#select-tip')).to_have_text(hint)
        assert not page.evaluate('String(getSelection())')
        ready(stage)
    fresh_note('fresh-note')
    for progress, label in zip(['requested','review','processed'],expected):
        click('#progress-'+progress)
        expect(loc('#status-note')).to_contain_text(label)
        expect(loc('[data-progress][aria-pressed=true]')).to_have_count(1)
        click('#select-note')
        selected=page.evaluate('window.getSelection().toString()')
        assert selected==loc('#status-note').inner_text() and len(selected)>20
        assert all(q not in selected for q in ['48','Mai','USDT','Photo club','Nhiếp ảnh','0x'])
        expect(loc('#select-tip')).not_to_have_text(hint)
        loc('#status-note').click(position={'x':12,'y':12})
        expect(loc('#select-tip')).to_have_text(hint)
        assert not page.evaluate('String(getSelection())')
        disclosure(0)
        ready(progress)
    click('#select-note')
    page.evaluate('''() => {
        const line = document.getElementById('status-note').firstChild
        const s = window.getSelection()
        s.setBaseAndExtent(line, 0, line, 5)
    }''')
    expect(loc('#select-tip')).to_have_text(hint)
    assert len(page.evaluate('String(getSelection())')) == 5
    click('#lang')
    expect(loc('#progress-processed')).to_have_attribute('aria-pressed','true')
    assert not page.evaluate('String(getSelection())')
    click('#lang')
    expect(loc('#status-note')).to_contain_text(expected[2])
    for start in (['channel-image'], ['view-public','leg-withdraw','to-chat']):
        click('#progress-processed')
        for control in start:
            click('#'+control)
        click('#to-note')
        fresh_note('reopen-'+start[0])
    click('#progress-processed')
    click('nav [href="#check"]')
    click('#sample-trusted')
    page.go_back()
    fresh_note('history-back')
    page.go_forward()
    expect(loc('#known')).to_have_value('')
    expect(loc('#copy')).to_have_value('')
    expect(loc('#result')).to_have_attribute('data-code','empty')
    click('nav [href="#learn"]')
    click('#progress-processed')
    click('#reset')
    disclosure(0)
    loc('#view-chat').focus()
    page.keyboard.press('Enter')
    disclosure(4)
    click('#channel-note')
    disclosure(0)
    fresh_note('after-reset')
    click('#progress-processed')
    click('main [href="#check"]')
    ready('address')
    for fixture,code in [('trusted','same'),('damaged','badCopy'),('replaced','different')]:
        click('#sample-'+fixture)
        expect(loc('#result')).to_have_attribute('data-code',code)
        assert loc('#copy').input_value() not in loc('#result').inner_text()
        ready(fixture)
    original = loc('#known').input_value()
    loc('#skip').focus()
    page.keyboard.press('Enter')
    expect(loc('main')).to_be_focused()
    assert page.url.endswith('#check')
    expect(loc('#known')).to_have_value(original)
    ready('skip')
    page.emulate_media(media='print')
    expect(loc('.inputs')).to_be_hidden()
    expect(loc('#result')).to_be_hidden()
    page.emulate_media(media='screen')
    ready('print-privacy')
    click('#lang')
    expect(loc('#result')).to_have_attribute('data-code','different')
    click('#lang')
    assert loc('#known').input_value()==original
    canary = 'qa_only_<svg/onload=void(0)>'
    loc('#copy').fill(canary)
    expect(loc('#result')).to_have_attribute('data-code','empty')
    click('#compare')
    expect(loc('#result')).to_have_attribute('data-code','badCopy')
    loc('#known').fill(' '+original)
    click('#compare')
    expect(loc('#result')).to_have_attribute('data-code','badReference')
    assert canary not in page.content() and canary not in page.url
    if not url.startswith('file:'):
        assert page.evaluate('localStorage.length + sessionStorage.length')==0
    click('#clear')
    expect(loc('#copy')).to_have_value('')
    expect(loc('#known')).to_have_value('')
    click('#compare')
    assert page.evaluate('document.activeElement.id')=='known'
    ready('clear')
    click('#sample-trusted')
    click('nav [href="#chain"]')
    click('nav [href="#check"]')
    expect(loc('#known')).to_have_value('')
    expect(loc('#copy')).to_have_value('')
    ready('return')
    click('main [href="#chain"]')
    assert loc('main .stats strong').all_text_contents()==['11','3','3','3']
    for control in loc('summary').all():
        control.click()
    assert loc('.logs li').count()==9
    assert loc('code').inner_text().startswith('0x0cb123c957f36b00')
    ready('evidence')
    click('#help')
    expect(loc('dialog')).to_be_visible()
    page.keyboard.press('Escape')
    expect(loc('dialog')).to_be_hidden()
    ready('dialog')
    click('main [href="#quiz"]')
    for round_no,answers in enumerate([[0,1,1,0],[1,2,0,2]]):
        for j,answer in enumerate(answers):
            click('#pick-'+str(answer))
            expect(loc('.choice.yes')).to_have_count(1)
            other=loc('#pick-'+str((answer+1)%3))
            expect(other).to_have_attribute('aria-disabled','true')
            other.focus()
            page.keyboard.press('Enter')
            expect(loc('.choice.yes')).to_have_count(1)
            ready('answer-'+str(j))
            click('#next')
        expect(loc('.quiz h1')).to_contain_text('0/4' if not round_no else '4/4')
        ready('recap')
        if round_no==0:
            click('#retry')
    page.emulate_media(media='print')
    expect(loc('.recap')).to_be_visible()
    expect(loc('.recap li')).to_have_count(4)
    expect(loc('#retry')).to_be_hidden()
    page.emulate_media(media='screen')
    ready('print-recap')
    loc('[data-review="0"]').click()
    disclosure(4)
    expect(loc('#view-service')).to_have_attribute('aria-pressed','true')
    ready('review')
    click('nav [href="#quiz"]')
    loc('[data-review="1"]').click()
    click('#channel-note')
    fresh_note('review-group')
    loc('#progress-review').focus()
    page.keyboard.press('Enter')
    loc('#select-note').focus()
    page.keyboard.press('Space')
    expect(loc('#status-note')).to_contain_text(expected[1])
    assert page.evaluate('String(getSelection())') == loc('#status-note').inner_text()
    ready('keyboard-note')
    assert not any(canary in address or original in address for address in requests)
    if offline:
        assert requests[begin:]==[],requests[begin:][:3]
    assert not errors,errors
    context.close()
    return dict(width=width,language=lang,checks=len(checks),requests_after_load=len(requests)-begin)

if __name__=='__main__':
    url=Path(__file__).resolve().parents[1].joinpath('docs/index.html').as_uri()
    if len(sys.argv)>1:
        url=sys.argv[1]
    with sync_playwright() as pw:
        browser=pw.chromium.launch()
        try:
            for width in (320,390,768,1024,1440):
                for lang in ('en','vi'):
                    print(json.dumps(exercise(browser,url,width,lang)))
        finally:
            browser.close()
