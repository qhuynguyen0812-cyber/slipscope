import { icon } from './icons.mjs'
import { initial, project, fields, views, legs, channels, questions, answerFor } from './policy.mjs'
import { training, compare, changedParts } from './compare.mjs'
import { scenes, quiz, updates } from './lessons.mjs'
import { receipt as record, bscscan, explorer, docs, repository, adapter } from './evidence.mjs'

import { start, change, contextLab } from './desk.mjs'
import { blankReply, chooseReply } from './reply.mjs'
import { replyDesk } from './reply-desk.mjs'

let desk = start()
let reply = blankReply()
const by = (id) => document.getElementById(id)
const main = by('main')
const routes = ['learn', 'check', 'chain', 'quiz']
let lang = 0,
  state = { ...initial },
  picks = [],
  step = 0,
  sample = '',
  progress = 'requested'
const t = (en, vi) => (lang ? vi : en)
const say = (s) => {
  by('announce').textContent = s
}
const route = () => ([...routes, 'context', 'reply'].includes(location.hash.slice(1)) ? location.hash.slice(1) : 'learn')
const link = (href, label) =>
  `<a class="external" href="${href}" target="_blank" rel="noopener noreferrer">${label} ${icon('out', 15)}<span class="sr"> ${t('opens a new tab', 'mở thẻ mới')}</span></a>`
const arrow = (page, label) => `<a class="action" href="#${page}">${label}${icon('arrow', 18)}</a>`
const button = (id, label, cls = '') =>
  `<button type="button" id="${id}" class="${cls}">${label}</button>`
const kicker = (title) => `<p class="eyebrow"><i></i>${title}</p>`
const navNames = () =>
  t(
    ['Rehearse', 'Check address', 'BSC evidence', 'Quiz'],
    ['Mô phỏng', 'So địa chỉ', 'Dữ liệu BSC', 'Câu hỏi'],
  )
const heading = (eyebrow, title, lead) =>
  `<section class="intro">${kicker(eyebrow)}<h1>${title}</h1><p>${lead}</p></section>`
function chrome() {
  document.documentElement.lang = t('en', 'vi')
  by('nav').setAttribute('aria-label', t('Main', 'Chính'))
  by('nav').innerHTML = routes
    .map(
      (id, i) => `<a href="#${id}" ${route() === id || (['context','reply'].includes(route()) && id === 'learn') ? 'aria-current="page"' : ''}>${navNames()[i]}</a>`,
    )
    .join('')
  by('skip').textContent = t('Skip to main content', 'Đến nội dung chính')
  by('lang').innerHTML = icon('globe', 17) + t('VI', 'EN')
  by('lang').setAttribute('aria-label', t('VI · Tiếng Việt', 'EN · English'))
  by('help').setAttribute('aria-label', t('Sources and limits', 'Nguồn và giới hạn'))
  by('help').innerHTML = icon('info', 20)
  const subpages = { context: t('Context exercise','Tình huống nhóm'), reply: t('Plan a reply','Soạn phản hồi') }
  document.title = (subpages[route()] || navNames()[routes.indexOf(route())]) + ' · SlipScope'
  by('foot').innerHTML =
    `<span>${icon('lock', 15)} ${t('Local exercise · No wallet or transfers', 'Thực hành tại máy · Không cần ví hay chuyển tiền')}</span><div>${button('sources', t('Sources & limits', 'Nguồn & giới hạn'))} ${link(repository, 'GitHub')}</div>`
}
const observerNames = () =>
  t(
    ['Public chain', 'Proving service', 'Group chat'],
    ['Người xem BSC', 'Dịch vụ chứng minh', 'Nhóm chat'],
  )
const fieldNames = () =>
  t(['Sender', 'Recipient', 'Amount', 'Token'], ['Bên gửi', 'Bên nhận', 'Số tiền', 'Token'])
const note = () => updates[progress][lang]
const selectionHint = () =>
  t('Practice only. Check the audience before sharing.', 'Mẫu để tập. Kiểm tra người nhận trước khi chia sẻ.')
const selectedHint = () =>
  t('Selected. Use Copy on your device.', 'Đã chọn. Dùng lệnh Sao chép của thiết bị.')
function wholeNoteSelected(line) {
  const selection = window.getSelection()
  return Boolean(
    selection &&
      selection.rangeCount === 1 &&
      line.contains(selection.anchorNode) &&
      line.contains(selection.focusNode) &&
      selection.toString() === line.textContent,
  )
}
function updatePanel() {
  const choices = segments(
    'progress',
    Object.keys(updates),
    progress,
    t(['Requested', 'In review', 'Processed'], ['Đã nhận đơn', 'Đang xét', 'Đã xử lý']),
    t('Practice with a sample status', 'Thử với tình trạng mẫu'),
  )
  return `<div class="update">${choices}
   <blockquote id="status-note" lang="${t('en', 'vi')}" tabindex="0" dir="auto">${note()}</blockquote>
   <div class="select-row">${button('select-note', t('Select sample', 'Chọn tin mẫu'), 'quiet')}
   <span id="select-tip" role="status">${selectionHint()}</span></div>
   <a class="plan-link" href="#reply">${t('Check who should get a reply', 'Kiểm tra nên nhắn cho ai')} ${icon('arrow',16)}</a></div>`
}
function readable(val) {
  return (
    {
      senderRef: t('Sender data', 'Dữ liệu bên gửi'),
      recipientRef: t('Recipient data', 'Dữ liệu bên nhận'),
      club: t('Photo club', 'CLB Nhiếp ảnh'),
    }[val] ?? val
  )
}
function displayName(item) {
  return item.view === 'public'
    ? t(['Deposit', 'Private send', 'Withdraw'], ['Nạp tiền', 'Chuyển nội bộ', 'Rút tiền'])[
        legs.indexOf(item.leg)
      ]
    : item.view === 'service'
      ? t('Witness inputs', 'Đầu vào cho bằng chứng')
      : item.channel === 'note'
        ? t('Status only', 'Chỉ báo trạng thái')
        : t('Screenshot', 'Ảnh chụp')
}
function count(item) {
  return `<span class="meter m${item.shown}"><span class="bars" aria-hidden="true">${fields.map((_, i) => `<i class="${i < item.shown ? 'hot' : ''}"></i>`).join('')}</span><b>${item.shown}/4</b> ${t('visible', 'hiện rõ')}</span>`
}
function paper(item) {
  const rows = fields
    .map((f, i) => {
      const value = item.values[f]
      return `<div class="row"><dt>${fieldNames()[i]}</dt><dd>${value === null ? `<span class="mask">${icon('lock', 14)}${t('Hidden', 'Ẩn')}</span>` : readable(value)}</dd></div>`
    })
    .join('')
  return `<div class="board ${item.scene}" id="board">
    <div class="boardTop">${icon(['globe', 'user', 'chat'][views.indexOf(state.view)], 18)} ${observerNames()[views.indexOf(state.view)]} ${count(item)}</div>
    <div class="sheet"><div class="paper"><div class="ticket"><div class="seal">${icon(item.scene === 'note' ? 'note' : 'receipt', 21)}</div>
    <div><small>${t('FICTIONAL EXAMPLE', 'VÍ DỤ GIẢ ĐỊNH')}</small><h2>${displayName(state)}</h2></div></div>
    <dl>${rows}</dl><div class="paperTail"><span>ANOMAPAY</span><i aria-hidden="true"></i><span>DEMO</span></div></div></div>
    <div class="boardBase">${icon('eye', 17)} ${t('Only these four fields are counted.', 'Chỉ đếm bốn mục minh họa trên.')}</div>
  </div>`
}
function segments(tag, list, chosen, names, title) {
  return `<fieldset class="switcher"><legend>${title}</legend><div class="segments">${list.map((key, i) => `<button type="button" id="${tag}-${key}" data-${tag}="${key}" aria-pressed="${key === chosen}">${names[i]}</button>`).join('')}</div></fieldset>`
}
function learn() {
  const item = project(state)
  const [headline, desc] = scenes[item.scene][lang]
  const subtitles = t(
    ['Explorer', 'Processing', 'What you share'],
    ['Trình khám phá', 'Khi xử lý', 'Điều bạn chia sẻ'],
  )
  const audience = views
    .map(
      (v, i) =>
        `<button type="button" id="view-${v}" data-view="${v}" aria-pressed="${v === state.view}">${icon(['globe', 'user', 'chat'][i], 23)}<b>${observerNames()[i]}</b><small>${subtitles[i]}</small></button>`,
    )
    .join('')
  const control =
    state.view === 'public'
      ? segments(
          'leg',
          legs,
          state.leg,
          t(['Deposit', 'Private send', 'Withdraw'], ['Nạp tiền', 'Chuyển nội bộ', 'Rút tiền']),
          t('Compare three independent examples', 'So sánh ba ví dụ độc lập'),
        )
      : state.view === 'chat'
        ? segments(
            'channel',
            channels,
            state.channel,
            [
              icon('image', 17) + t('Screenshot', 'Ảnh chụp'),
              icon('note', 17) + t('Status only', 'Chỉ trạng thái'),
            ],
            t('What do you share?', 'Bạn chia sẻ gì?'),
          )
        : `<div class="process">${icon('proof', 25)}<div><b>${t('Private send', 'Chuyển nội bộ')}</b><p>${t('Inputs used to create a proof', 'Dữ liệu dùng để tạo bằng chứng')}</p></div></div>`
  const next =
    state.view === 'public'
      ? button(
          'to-chat',
          t('Try sharing a screenshot', 'Thử chia sẻ ảnh') + icon('arrow', 18),
          'action',
        )
      : state.view === 'service'
        ? button('to-chat', t('See the chat view', 'Xem nhóm chat') + icon('arrow', 18), 'action')
        : state.channel === 'image'
          ? button(
              'to-note',
              t('Use a status note', 'Đổi sang thông báo') + icon('arrow', 18),
              'action',
            )
          : arrow('check', t('Check a Pay Address', 'So sánh Pay Address'))
  const safer = item.scene === 'note' ? updatePanel() : ''
  return (
    heading(
      t('AnomaPay · Club treasury lab', 'AnomaPay · Thực hành cho thủ quỹ'),
      t('Who can see the <em>refund?</em>', 'Ai thấy <em>khoản hoàn tiền?</em>'),
      t(
        'Your photo club owes Mai 48 USDT for prints. Switch viewers to see what each learns.',
        'CLB Nhiếp ảnh hoàn cho Mai 48 USDT tiền in ảnh. Đổi góc nhìn để xem mỗi bên biết gì.',
      ),
    ) +
    `<div class="stage">${paper(item)}
 <section class="controls"><fieldset class="audience"><legend>${t('Choose a viewer', 'Chọn người xem')}</legend><div class="viewers">${audience}</div></fieldset>
 ${control}<div class="why"><h2>${headline}</h2>${safer}<p>${desc}</p></div>
 <div class="actions">${next}${button('reset', icon('reset', 16) + t('Reset', 'Đặt lại'), 'quiet')}</div></section></div>
 <div class="practice-links"><a href="#context" class="contextLink"><span><strong>${t('Can a short note give the request away?', 'Tin ngắn có thể làm lộ khoản chi nào?')}</strong><small>${t('Test the same words against two club lists.', 'Thử cùng một tin với hai danh sách mẫu.')}</small></span>${icon('arrow',21)}</a>
 <a href="#reply" class="contextLink"><span><strong>${t('Plan a reply', 'Soạn phản hồi')}</strong><small>${t('Group update, private reply or wait?', 'Báo cả nhóm, nhắn riêng hay chờ thêm?')}</small></span>${icon('arrow',21)}</a></div>`
  )
}
const resultText = () => ({
  empty: t(
    ['Ready to compare', 'Choose an example or enter two public Pay Addresses.'],
    ['Sẵn sàng so sánh', 'Chọn ví dụ hoặc nhập hai Pay Address công khai.'],
  ),
  same: t(
    [
      'Exact match',
      'Both strings pass the SDK format check and match in full. Confirm who supplied the original via an independent trusted channel.',
    ],
    [
      'Trùng khớp hoàn toàn',
      'Hai chuỗi đúng định dạng SDK và trùng toàn bộ. Xác nhận nguồn bản gốc qua một kênh độc lập, đáng tin cậy.',
    ],
  ),
  different: t(
    [
      'Different addresses',
      'Both pass the format check. Stop and reconfirm the address with the recipient via a trusted channel.',
    ],
    [
      'Hai địa chỉ khác nhau',
      'Cả hai đúng định dạng. Dừng lại và xác nhận với người nhận qua một kênh tin cậy.',
    ],
  ),
  badReference: t(
    [
      'Check the original',
      'The first address failed the format check. Obtain the full original directly from the recipient.',
    ],
    ['Kiểm tra bản gốc', 'Địa chỉ đầu sai định dạng. Lấy lại bản gốc đầy đủ trực tiếp từ người nhận.'],
  ),
  badCopy: t(
    [
      'Check the copy',
      'The second address failed the format check. Ask for a fresh copy. Never guess a missing character.',
    ],
    ['Kiểm tra bản sao', 'Địa chỉ sau sai định dạng. Xin lại bản mới, không đoán ký tự bị thiếu.'],
  ),
})
function comparePanel() {
  return (
    heading(
      t('AnomaPay · Local tool', 'AnomaPay · Công cụ tại máy'),
      t('Do both addresses <em>match?</em>', 'Hai địa chỉ có <em>trùng nhau?</em>'),
      t(
        'Compare a trusted original with a second copy. A similar beginning can hide a different address.',
        'So sánh bản gốc đáng tin với bản sao. Hai địa chỉ có cùng phần đầu vẫn có thể khác nhau.',
      ),
    ) +
    `<div class="split"><section class="card inputs"><h2>${t('Try a training pair', 'Thử cặp địa chỉ mẫu')}</h2>
 <div class="samples">${['trusted', 'replaced', 'damaged'].map((id, i) => `<button type="button" id="sample-${id}" data-sample="${id}" aria-pressed="false">${t(['Same', 'Replaced', 'Typo'], ['Trùng', 'Bị thay', 'Gõ nhầm'])[i]}</button>`).join('')}</div>
 <p class="hint" id="warning">${t('Public AnomaPay addresses only. Never paste secrets. Examples are synthetic and unusable for payment.', 'Chỉ dùng Pay Address công khai. Không dán bí mật. Mẫu giả lập không dùng được để thanh toán.')}</p>
 ${['known', 'copy']
   .map(
     (
       id,
       i,
     ) => `<label for="${id}">${t(['Trusted original', 'Second copy'], ['Bản gốc đáng tin', 'Bản sao cần so'])[i]}</label>
 <textarea id="${id}" aria-describedby="warning" placeholder="${t('Public Pay Address', 'Pay Address công khai')}" spellcheck="false" autocomplete="off" autocorrect="off" autocapitalize="off" translate="no" rows="3" dir="ltr"></textarea>`,
   )
   .join('')}
 <div class="actions">${button('compare', t('Compare', 'So sánh') + icon('arrow', 18), 'action')}${button('clear', icon('reset', 16) + t('Clear both', 'Xóa cả hai'), 'quiet')}</div></section>
 <aside class="side"><div class="verdict" id="result" role="status" aria-atomic="true"></div>
 <details open><summary>${t('What does this test?', 'Kiểm tra những gì?')}</summary><p>${t('The Anoma SDK decodes 135 bytes, checks CRC32 and re-encodes each address. SlipScope then compares the full strings. This cannot verify who owns an address or whether its keys are usable.', 'SDK Anoma giải mã 135 byte, kiểm tra CRC32 và mã hóa lại mỗi địa chỉ. SlipScope so toàn bộ chuỗi. Quy trình này không xác nhận chủ sở hữu hay khả năng sử dụng khóa.')}</p></details>
 <p class="hint">${icon('lock', 15)} ${t('Inputs stay in this tab. Switching sections clears them.', 'Dữ liệu chỉ ở thẻ này. Đổi mục sẽ xóa nội dung nhập.')}</p>
 ${arrow('chain', t('Inspect BSC evidence', 'Xem dữ liệu BSC'))}</aside></div>`
  )
}
function markSample(id) {
  sample = id
  for (const b of main.querySelectorAll('[data-sample]'))
    b.setAttribute('aria-pressed', String(b.dataset.sample === id))
}
function verdict(run = false) {
  const first = by('known'),
    second = by('copy')
  const code = run ? compare(first.value, second.value) : 'empty'
  const [title, copy] = resultText()[code]
  const names = t(
    [
      'Authority public key',
      'Discovery public key',
      'Encryption public key',
      'Nullifier key commitment',
    ],
    [
      'Khóa công khai ủy quyền',
      'Khóa công khai khám phá',
      'Khóa công khai mã hóa',
      'Cam kết khóa vô hiệu hóa',
    ],
  )
  const diff =
    code === 'different'
      ? changedParts(first.value, second.value)
          .map((i) => names[i])
          .join(', ')
      : ''
  first.setAttribute('aria-invalid', String(code === 'badReference'))
  second.setAttribute('aria-invalid', String(code === 'badCopy'))
  const box = by('result')
  box.dataset.code = code
  box.innerHTML = `${icon(code === 'same' ? 'check' : code === 'empty' ? 'keys' : 'alert', 32)}<h2>${title}</h2><p>${copy}</p>${diff ? `<p class="detail"><b>${t('Changed component', 'Thành phần khác')}</b>${diff}</p>` : ''}${sample ? `<small>${t('TRAINING EXAMPLE', 'VÍ DỤ THỰC HÀNH')}</small>` : ''}`
}
function chain() {
  const stats = [
    [
      record.consumed,
      t('Nullifiers', 'Mã vô hiệu hóa'),
      t('Mark consumed resources to prevent reuse.', 'Đánh dấu tài nguyên đã dùng để tránh dùng lại.'),
    ],
    [
      record.created,
      t('Commitments', 'Cam kết'),
      t(
        'Represent created resources, including possible change.',
        'Đại diện tài nguyên mới, có thể gồm cả tiền thừa.',
      ),
    ],
    [
      record.resources,
      t('Resource payloads', 'Gói tài nguyên'),
      t('Resource data attached to commitments.', 'Dữ liệu tài nguyên gắn với cam kết.'),
    ],
    [
      record.discoveries,
      t('Discovery payloads', 'Gói khám phá'),
      t('Help recipients find their resources.', 'Giúp bên nhận tìm tài nguyên của mình.'),
    ],
  ]
  return (
    heading(
      t('BNB Smart Chain · Saved public receipt', 'BNB Smart Chain · Biên nhận công khai đã lưu'),
      t('What does BSC <em>record?</em>', 'BSC ghi nhận <em>điều gì?</em>'),
      t(
        'One real Anoma adapter transaction, separate from the fictional refund. No names or payment amounts are inferred.',
        'Một giao dịch thật của bộ điều hợp Anoma, tách biệt với ví dụ hoàn tiền. Không suy luận danh tính hoặc số tiền.',
      ),
    ) +
    `<div class="split evidence"><section><div class="block"><div class="blockHead">${icon('proof', 22)} ${t('Block', 'Khối')} ${record.block.toLocaleString(t('en-US', 'vi-VN'))}<span>BSC · ${record.chain}</span></div>
 <div class="stats">${stats.map(([n, title, desc]) => `<div><strong>${n}</strong><b>${title}</b><p>${desc}</p></div>`).join('')}</div></div>
 <div class="inlineLinks">${link(explorer, 'Anoma Explorer')} ${link(bscscan, 'BscScan')}</div></section>
 <section class="side"><h2>${t('Three commitments ≠ three people', 'Ba cam kết ≠ ba người')}</h2>
 <p>${t('These counts describe an action in the protocol. They cannot tell you how many people were paid, prove a reimbursement, or establish that a specific person took part.', 'Các số đếm mô tả thao tác của giao thức. Chúng không cho biết có bao nhiêu người nhận tiền, chứng minh khoản hoàn hay xác nhận một người cụ thể có tham gia.')}</p>
 <details><summary>${t('Inspect all nine logs', 'Xem cả chín bản ghi')}</summary>
 <ol class="logs">${record.steps.map((r) => `<li><span>${r.position}</span>${r.event === 'Other' ? t('Uninterpreted event', 'Sự kiện chưa diễn giải') : r.event}</li>`).join('')}</ol>
 <p>${t('The replay checks log 1066 against a saved digest. Its meaning is left open.', 'Mã đối chiếu kiểm tra cả bản ghi 1066 bằng giá trị băm đã lưu. Ứng dụng không diễn giải sự kiện này.')}</p></details>
 <details><summary>${t('Reproduce these counts', 'Tự kiểm tra số liệu')}</summary>
 <p>${t('On Node 22.18+ in the source folder, install the pinned dependencies and run the read-only replay. It queries BSC for one public receipt.', 'Trong thư mục mã nguồn, dùng Node 22.18 trở lên, cài phụ thuộc đã khóa phiên bản và chạy lệnh chỉ đọc một biên nhận BSC.')}</p>
 <pre>npm ci
npm run replay</pre><p>${t('Transaction hash', 'Mã giao dịch')}</p><code>${record.hash}</code>
 <p>${t('Counts depend on the RPC provider. No proof or block consensus is verified in this page.', 'Số liệu phụ thuộc vào nguồn RPC. Trang này không xác minh bằng chứng mật mã hay đồng thuận khối.')}</p><div class="inlineLinks">${link(repository + '/blob/main/tools/replay.mjs', t('Replay code', 'Mã đối chiếu'))} ${link(adapter, t('Adapter', 'Bộ điều hợp'))}</div></details>
 ${arrow('quiz', t('Try four questions', 'Thử bốn câu hỏi'))}</section></div>`
  )
}
function quizPanel() {
  const done = step === questions.length
  const score = picks.reduce((n, answer, i) => n + Number(answerFor(i, answer)), 0)
  const q = questions[step],
    picked = picks[step]
  const [prompt, choices, why] = done ? [] : quiz[q.id][lang]
  const ok = !done && picked !== undefined && answerFor(step, picked)
  const feedback = done ? '' : ok ? t('Correct', 'Đúng rồi') : t('Look again', 'Xem lại nhé')
  const buttons = done
    ? ''
    : choices
        .map((choice, i) => {
          const mark = picked === undefined ? '' : q.correct === i ? 'yes' : picked === i ? 'no' : ''
          return `<button type="button" id="pick-${i}" data-pick="${i}" ${picked === undefined ? '' : 'aria-disabled="true"'} class="choice ${mark}"><span>${String.fromCharCode(65 + i)}</span>${choice}${mark ? icon(mark === 'yes' ? 'check' : 'close') : ''}</button>`
        })
        .join('')
  return `<section class="quiz"><div class="quizStatus">${kicker(t('Practice quiz', 'Tự kiểm tra'))}<span>${done ? t('Finished', 'Hoàn thành') : t('Question ', 'Câu ') + (step + 1) + ' / ' + questions.length}</span></div>
 <div class="progress" aria-hidden="true">${questions.map((_, i) => `<i class="${i < picks.length ? 'filled' : i === step ? 'current' : ''}"></i>`).join('')}</div>
 ${
   done
     ? `<h1>${t('Your result', 'Kết quả')} <em>${score}/4</em></h1>
 <p>${t('Take these habits back to your club.', 'Lưu ý cho lần hoàn tiền tới.')}</p>
 <ul class="recap">${questions.map((entry, i) => `<li>${icon(answerFor(i, picks[i]) ? 'check' : 'info', 21)}<span><span class="sr">${answerFor(i, picks[i]) ? t('Correct. ', 'Đúng. ') : t('Review needed. ', 'Cần xem lại. ')}</span>${quiz[entry.id][lang][2]}</span><a href="#${entry.route}" data-review="${i}" aria-label="${t('Review question ', 'Xem lại câu ')}${i + 1}">${t('Review', 'Xem lại')}${icon('arrow', 15)}</a></li>`).join('')}</ul>
 <div class="actions">${button('retry', icon('reset', 18) + t('Try again', 'Làm lại'), 'action')}${button('print', t('Print recap', 'In ghi chú'), 'quiet')}</div>`
     : `<h1>${prompt}</h1><div class="choices">${buttons}</div>${
         picked === undefined
           ? ''
           : `<div class="feedback" role="status"><h2>${feedback}</h2><p>${why}</p></div>
 <div class="actions">${button('next', (step === 3 ? t('See recap', 'Xem kết quả') : t('Next question', 'Câu kế tiếp')) + icon('arrow', 17), 'action')}</div>`
       }`
 }</section>`
}
function info() {
  const items = [
    [docs + 'anoma-pay-privacy-guarantees', t('What the public sees', 'Dữ liệu công khai')],
    [docs + 'anoma-pay-trust-model', t('What the prover sees', 'Dữ liệu bên tạo bằng chứng thấy')],
    [docs + 'transfers', t('Deposit, transfer and withdrawal', 'Nạp, chuyển và rút')],
    [docs + 'sdk-overview', 'Anoma App SDK'],
    [repository + '/blob/main/METHOD.md', t('Assumptions and replay', 'Giả định và cách đối chiếu')],
  ]
  by('info').innerHTML =
    `<div class="modal"><div>${kicker('SlipScope')}${button('close', icon('close'), 'quiet')}</div>
 <h2 id="infoTitle">${t('Sources & limits', 'Nguồn & giới hạn')}</h2>
 <p>${t('This independent teaching tool models four fields. The club, example addresses and refund amount are invented. Entry and exit examples assume ordinary public ERC-20 transfers. The screenshot is illustrative.', 'Công cụ độc lập mô phỏng bốn trường. Câu lạc bộ, địa chỉ và số tiền đều giả định. Lúc nạp và rút, ví dụ giả định chuyển token ERC-20 công khai thông thường. Ảnh chụp chỉ để minh họa.')}</p>
 <p>${t('A hidden field may still be guessed from timing, other records or network metadata. The app does not model every observer, swaps or guarantees of anonymity. Services and their trust assumptions can change.', 'Thời điểm, bản ghi khác hoặc siêu dữ liệu mạng vẫn có thể giúp đoán mục bị che. Ứng dụng không mô phỏng mọi người quan sát hay giao dịch hoán đổi, cũng không bảo đảm ẩn danh. Dịch vụ có thể thay đổi.')}</p>
 <ul>${items.map(([url, label]) => `<li>${link(url, label)}</li>`).join('')}</ul>
 <p class="hint">${t('External links open other sites. SlipScope does not send them your entries.', 'Liên kết ngoài mở trang khác. SlipScope không gửi dữ liệu bạn nhập tới đó.')}</p></div>`
  by('close').setAttribute('aria-label', t('Close', 'Đóng'))
  by('info').showModal()
  by('info').scrollTop = 0
}
function wipe() {
  for (const id of ['known', 'copy']) if (by(id)) by(id).value = ''
  sample = ''
}
function render(focus = '', top = false) {
  wipe()
  say('')
  chrome()
  main.innerHTML = { learn, check: comparePanel, chain, quiz: quizPanel, context: () => contextLab(desk, lang), reply: () => replyDesk(reply,lang) }[route()]()
  // Keep the stage during translation, but never carry a completed refund into a fresh note.
  if (!by('status-note')) progress = 'requested'
  if (route() === 'check') verdict()
  if (focus) by(focus)?.focus({ preventScroll: true })
  if (top) window.scrollTo(0, 0)
}
function showView(move, focus) {
  state = { ...state, ...move }
  render(focus)
  const item = project(state)
  say(
    observerNames()[views.indexOf(state.view)] +
      ' · ' +
      displayName(state) +
      ' · ' +
      item.shown +
      '/4 ' +
      t('visible', 'hiện rõ') +
      '. ' +
      scenes[item.scene][lang][0],
  )
  // Keep the demonstration in view on narrow phones without losing keyboard focus.
  if (by('board').getBoundingClientRect().bottom < 80) by('board').scrollIntoView({ block: 'start' })
}
document.addEventListener('click', (event) => {
  const el = event.target.closest('button,[data-review]')
  if (!el) return
  const { id, dataset: d } = el
  if (d.reply && route() === 'reply') {
    reply = chooseReply(reply, d.reply, d.option)
    const destination = id === 'rp-instead' ? 'rp-member' : id === 'rp-reset' ? 'rp-unchecked' : id
    window.getSelection()?.removeAllRanges()
    render(destination)
    const panel = by('reply-output')
    const answer = ['group','private','contact','narrow','hold','ledger'].includes(panel.dataset.state)
    say([by('reply-heading').innerText,by('reply-reason').innerText].join('. '))
    const target = by(destination)
    if (answer && panel.getBoundingClientRect().bottom > innerHeight) {
      panel.scrollIntoView({block:'nearest'})
    } else {
      const next = target.closest('fieldset').nextElementSibling
      if (next?.tagName === 'FIELDSET') next.scrollIntoView({block:'nearest'})
    }
    if (target.getBoundingClientRect().top < 0 || target.getBoundingClientRect().bottom > innerHeight)
      target.scrollIntoView({block:'nearest'})
    return
  }
  if (d.clue !== undefined && route() === 'context') {
    desk = change(desk, d.clue)
    const response = ['group', 'private'].includes(d.clue)
    const reset = d.clue === 'restart'
    render(response ? 'decision' : reset ? 'clue-switch' : id)
    if (response) by('decision').scrollIntoView({ block: 'nearest' })
    else {
      say([by('which-week').textContent, by('draft-copy').textContent, by('fit-number').textContent,
        by('fit-label').textContent, by('same-words')?.innerText || ''].join(' · '))
      if (reset) by('clue-switch').scrollIntoView({ block: 'center' })
    }
    return
  }
  if (id === 'lang') {
    const values =
      route() === 'check'
        ? [by('known').value, by('copy').value, sample, by('result').dataset.code]
        : null
    lang = 1 - lang
    render('lang')
    if (values) {
      by('known').value = values[0]
      by('copy').value = values[1]
      markSample(values[2])
      verdict(values[3] !== 'empty')
    }
  }
  if (id === 'help' || id === 'sources') info()
  if (id === 'close') by('info').close()
  if (d.view) showView({ view: d.view, leg: 'inside' }, id)
  if (d.leg) showView({ leg: d.leg }, id)
  if (d.channel) showView({ channel: d.channel }, id)
  if (id === 'to-chat') showView({ view: 'chat', leg: 'inside', channel: 'image' }, 'view-chat')
  if (id === 'to-note') showView({ channel: 'note' }, 'channel-note')
  if (id === 'reset') {
    progress = 'requested'
    showView(initial, 'reset')
  }
  if (d.progress && Object.hasOwn(updates, d.progress)) {
    progress = d.progress
    for (const node of main.querySelectorAll('[data-progress]'))
      node.setAttribute('aria-pressed', String(node.dataset.progress === progress))
    by('status-note').textContent = note()
    by('select-tip').textContent = selectionHint()
    say(note())
  }
  if (id === 'select-note' || id === 'reply-select') {
    const line = by(id === 'reply-select' ? 'reply-note' : 'status-note')
    line.focus({ preventScroll: true })
    const sel = window.getSelection()
    if (sel) {
      const range = document.createRange()
      range.selectNodeContents(line)
      sel.removeAllRanges()
      sel.addRange(range)
    }
    by(id === 'reply-select' ? 'reply-tip' : 'select-tip').textContent =
      wholeNoteSelected(line)
        ? selectedHint()
        : t('Select the line manually, then copy.', 'Chọn dòng tin nhắn rồi sao chép.')
  }
  if (d.sample) {
    by('known').value = training.trusted
    by('copy').value = training[d.sample]
    markSample(d.sample)
    verdict(true)
    if (matchMedia('(max-width: 860px)').matches) by('result').scrollIntoView({ block: 'nearest' })
  }
  if (id === 'compare') {
    verdict(true)
    if (!by('known').value || !by('copy').value) {
      by(!by('known').value ? 'known' : 'copy').focus()
      say(t('Enter both public Pay Addresses.', 'Nhập cả hai Pay Address.'))
    } else if (matchMedia('(max-width: 860px)').matches)
      by('result').scrollIntoView({ block: 'nearest' })
  }
  if (id === 'clear') {
    wipe()
    markSample('')
    verdict()
    by('known').focus()
  }
  if (d.pick !== undefined && picks[step] === undefined) {
    picks.push(Number(d.pick))
    render(id)
    say(main.querySelector('.feedback').textContent)
    main.querySelector('.feedback').scrollIntoView({ block: 'nearest' })
  }
  if (id === 'next' && picks[step] !== undefined) {
    step++
    render('main', true)
  }
  if (id === 'retry') {
    step = 0
    picks = []
    render('main', true)
  }
  if (id === 'print') window.print()
  if (d.review !== undefined) state = { ...initial, view: questions[Number(d.review)].view || 'public' }
})
document.addEventListener('selectionchange', () => {
  const line = by('status-note') || by('reply-note')
  if (!line) return
  const tip = by('select-tip') || by('reply-tip')
  const selected = selectedHint()
  if (wholeNoteSelected(line)) {
    if (tip.textContent !== selected) tip.textContent = selected
  } else if (tip.textContent === selected) tip.textContent = line.id === 'reply-note'
    ? t('Check the chat before pasting.', 'Kiểm tra đúng nơi trước khi dán.') : selectionHint()
})
main.addEventListener('input', (e) => {
  if (['known', 'copy'].includes(e.target.id)) {
    markSample('')
    verdict()
  }
})
window.addEventListener('pagehide', () => {
  wipe()
  if (route() === 'reply') {
    reply = blankReply()
    render()
  }
  if (by('result')) {
    markSample('')
    verdict()
  }
})
by('skip').addEventListener('click', (event) => {
  event.preventDefault()
  main.focus({ preventScroll: true })
  main.scrollIntoView({ block: 'start' })
})
window.addEventListener('hashchange', () => {
  by('info').close()
  if (route() !== 'context') desk = start()
  if (route() !== 'reply') reply = blankReply()
  render('main', true)
})
render()
