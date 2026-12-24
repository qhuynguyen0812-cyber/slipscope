import { sheets, examine, decide } from './context.mjs'
import { icon } from './icons.mjs'

export const start = () => ({ room: 0, mask: 7, answer: null, compared: false, first: [null,null] })
export function change(state, action) {
  if (action === 'restart') return start()
  if (action === 'switch') return { ...state, room: 1-state.room, answer: null, compared: true }
  if (['0','1','2'].includes(action))
    return { ...state, mask: state.mask ^ (1 << Number(action)), answer: null }
  if (!['group','private'].includes(action)) return state
  const answer = decide(state.room, state.mask, action === 'private')
  const first = [...state.first]
  if (first[state.room] === null) first[state.room] = answer
  return { ...state, answer, first }
}

export function contextLab(state, lang) {
  const t = (en, vi) => lang ? vi : en
  const {room,mask,answer,first} = state
  const {count, fits} = examine(room,mask)
  const clues = t(['Printing','Tuesday','Evening'],['In ảnh','Thứ Ba','Buổi tối'])
  const other = t(['Travel','Monday','Morning'],['Đi lại','Thứ Hai','Buổi sáng'])
  const note = t('Request under review.', 'Đề nghị đang được xét.')
  const noteFor = bits => [note,clues.filter((_,i)=>bits & (1<<i)).join(' · ')].filter(Boolean).join(' ')
  const title = t('Week ','Tuần ') + (room ? 'B':'A')
  const btn = (id, label, cls='quiet') => `<button class="${cls}" type="button" id="clue-${id}" data-clue="${id}">${label}</button>`
  const rows = sheets[room].map((row,i) =>
    `<tr class="${fits[i]?'fits':'miss'}"><th scope="row">${room?'B':'A'}0${i+1}</th>${row.map((v,j)=>`<td>${v?clues[j]:other[j]}</td>`).join('')}<td>${fits[i]?icon('check',15):'–'}<span class="sr">${fits[i]?t('Matches','Khớp'):t('Excluded','Loại')}</span></td></tr>`
  ).join('')
  const switches = clues.map((word,i)=>`<button type="button" data-clue="${i}" id="clue-${i}" aria-pressed="${!!(mask & (1<<i))}"><span aria-hidden="true">${mask & (1<<i)?'✓':'+'}</span> ${word}</button>`).join('')
  const reasons = {
    unique: t('Only A01 fits. Try dropping the day and time. The club only asked about printing.', 'Chỉ A01 khớp. Thử bỏ ngày và buổi. Nhóm chỉ hỏi về tiền in ảnh.'),
    missing: t('The note omits the topic. Try keeping just “Printing” so the group gets an answer.', 'Tin chưa nói khoản nào đang được xét. Thử chỉ giữ “In ảnh” để trả lời đúng câu hỏi.'),
    extra: t('Two requests still fit. Drop the remaining time clue to include all four printing requests.', 'Còn hai đề nghị khớp. Bỏ nốt chi tiết thời gian để cả bốn đề nghị in ảnh đều khớp.'),
    enough: t('All four printing requests fit. The category answers the question. Would those same words single out a request in week B?', 'Cả bốn đề nghị in ảnh đều khớp. Chỉ cần nêu loại chi. Sang tuần B, liệu cùng một tin có làm lộ một đề nghị cụ thể?'),
    private: t('Only B06 concerns printing. Every draft that mentions printing singles it out. Removing the category loses the answer. Discuss this case privately.', 'Chỉ B06 liên quan đến in ảnh. Cứ nêu “In ảnh” là cả nhóm biết dòng nào. Bỏ loại chi lại thiếu câu trả lời. Hãy trao đổi riêng.'),
  }
  const caption = t(count === 1 ? 'matching request' : 'matching requests','đề nghị khớp')
  // Reveal the second count after a week switch, so the initial view permits a prediction.
  const compare = !state.compared ? '' : `<div id="same-words">
    <b>${t('Same draft', 'Cùng một tin')}</b>
    ${sheets.map((_,i) =>
      `<span${i === room ? ' class="current"' : ''}>${t('Week', 'Tuần')} ${i ? 'B' : 'A'} <b>${examine(i,mask).count}/8</b></span>`
    ).join('')}
  </div>`
  function verdictTitle() {
    if (answer.correct) return answer.privateReply
      ? t('Private reply fits this week', 'Tuần này nên nhắn riêng')
      : t('Group note meets the exercise goal', 'Tin nhóm đạt yêu cầu bài tập')
    return answer.privateReply
      ? t('Private is cautious. Try answering the group too.', 'Nhắn riêng là thận trọng. Thử trả lời cả nhóm nữa nhé.')
      : t('Try a different choice', 'Thử cách khác')
  }
  const result = !answer ? '' : `<div id="decision" class="decision ${answer.correct?'ok':'revise'}" tabindex="-1">
    <strong>${verdictTitle()}</strong>
    <p>${reasons[answer.feedback]}</p></div>`
  const records = first.map((rec,i) => `<li><b>${i?'B':'A'}</b> ${!rec ? t('No attempt','Chưa thử') :
    [rec.privateReply?t('Private','Riêng'):t('Group','Nhóm'),rec.count+'/8',rec.correct?t('Goal met','Đạt'):t('Review','Xem lại')].join(' · ')}</li>`).join('')
  return `<div class="contextLab">
    <section class="intro"><p class="eyebrow"><i></i>${t('AnomaPay · Context exercise','AnomaPay · Thử giữ riêng tư')}</p>
      <h1>${t('Which requests <em>fit the note?</em>', 'Tin nhắn khớp <em>đề nghị nào?</em>')}</h1>
      <p>${t('All eight requests are under review. The club asks about printing. Keep the fewest clues that answer the question and still fit several rows. If only one row can fit, reply privately.', 'Cả tám đề nghị đều đang được xét. Nhóm hỏi về tiền in ảnh. Hãy giữ ít chi tiết nhất mà vẫn trả lời đúng câu hỏi và khớp nhiều dòng. Nếu chỉ có thể khớp một dòng, hãy nhắn riêng.')}</p>
    </section>
    <div class="desk">
      <section class="draft">
        <div class="draft-top"><b id="which-week">${title}</b>${btn('switch',t('Compare week ','So với tuần ')+(room?'A':'B')+' ↔')}</div>
        <fieldset><legend>${t('What goes into the group note?', 'Giữ chi tiết nào trong tin nhóm?')}</legend>
          <div class="chipset">${switches}</div></fieldset>
        <div class="mock"><span>${t('Practice draft · Nothing is sent','Tin giả lập · Không gửi đi')}</span><p id="draft-copy">${noteFor(mask)}</p></div>
        <div class="count-line"><b id="fit-number">${count}/8</b> <strong id="fit-label">${caption}</strong><span aria-hidden="true">${fits.map(x=>`<i class="${x?'on':''}"></i>`).join('')}</span></div>
        ${compare}
        <div class="choicesDesk">${btn('group',t('Choose group','Chọn nhóm'),'action')}${btn('private',t('Choose private','Chọn riêng'))}</div>
        ${result}
        <ul class="first-clues" aria-label="${t('First choices','Lần chọn đầu')}"><li>${t('First choices · Kept after retries','Lần chọn đầu · Giữ cả khi thử lại')}</li>${records}</ul>
      </section>
      <section class="requests"><h2>${t('Club list','Danh sách nhóm')} · ${title}</h2>
        <table><caption>${t('Fictional requests already known to the group','Đề nghị giả định mà nhóm đã biết')}</caption>
        <thead><tr>${t(['ID','Expense','Day','Time','Fit'],['Mã','Loại chi','Ngày','Buổi','Khớp']).map(h=>`<th scope="col">${h}</th>`).join('')}</tr></thead>
        <tbody>${rows}</tbody></table>
        <p>${state.compared
          ? t('The words stayed the same. Only the club list changed. Try a different clue to compare again.', 'Tin giữ nguyên khi đổi tuần, chỉ danh sách của nhóm thay đổi. Thử bật hoặc tắt một chi tiết để so sánh tiếp.')
          : t('Predict how many requests will match in the other week. Switch weeks to check.', 'Thử đoán xem cùng một tin sẽ khớp mấy dòng ở tuần kia. Đổi tuần để kiểm tra.')}</p>
      </section>
    </div>
    <p class="desk-note">${t('The draft omits sender, recipient, amount and token. The clues come from the club’s own list, outside AnomaPay. Even four matches cannot guarantee anonymity. Other messages or timing may narrow them down.', 'Tin đã bỏ người gửi, người nhận, số tiền và loại token. Manh mối đến từ danh sách riêng của nhóm, nằm ngoài AnomaPay. Ngay cả bốn dòng khớp cũng chưa bảo đảm ẩn danh vì người đọc có thể biết thêm thời điểm hoặc tin khác.')}</p>
    <div class="actions"><a href="#learn">${t('← Rehearse again','← Về mô phỏng')}</a>${btn('restart',t('Clear both attempts','Làm lại hai tuần'))}<a href="#reply">${t('Plan a reply', 'Soạn phản hồi')} ${icon('arrow',16)}</a></div>
  </div>`
}
