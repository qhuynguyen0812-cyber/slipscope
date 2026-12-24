import { stages, audiences, checks, outcome, draftReply } from './reply.mjs'
import { icon } from './icons.mjs'

export function replyDesk(state, lang) {
  const t = (en, vi) => lang ? vi : en
  const result = outcome(state)
  const message = draftReply(state, lang)
  const { audience, stage } = state
  const hasStage = stages.includes(stage) && stage !== 'unchecked'
  const needsCheck = hasStage && (audience === 'group' || audience === 'member')
  const ready = Boolean(message)
  const guidance = {
    chooseStage: [
      t('Start with the ledger', 'Bắt đầu từ sổ nội bộ'),
      t('Choose the last stage you can confirm. A public AnomaPay event alone cannot tell you who received a refund.', 'Chọn bước gần nhất bạn kiểm chứng được. Chỉ nhìn sự kiện AnomaPay công khai sẽ chưa biết ai đã nhận tiền.'),
    ],
    ledger: [
      t('Check the record first', 'Kiểm tra sổ trước'),
      t('Look up the request in your restricted ledger. If a payment is still pending, wait for confirmation before calling it processed.', 'Tìm đề nghị trong sổ nội bộ. Nếu giao dịch còn chờ, hãy đợi xác nhận trước khi báo đã xử lý.'),
    ],
    chooseAudience: [
      t('Who needs an answer?', 'Ai cần được trả lời?'),
      t('A private AnomaPay transfer can still be exposed in chat. Share the status only with people who need it.', 'Tin nhắn vẫn có thể làm lộ một giao dịch riêng tư trên AnomaPay. Chỉ báo tình trạng cho người cần biết.'),
    ],
    hold: [
      t('Skip the update', 'Chưa cần gửi tin'),
      t('Keep the record in the restricted ledger. Wait until there is a clear reason to share an update.', 'Giữ thông tin trong sổ nội bộ. Chỉ báo khi đã rõ ai cần biết và vì sao.'),
    ],
    confirm: audience === 'member' ? [
      t('Check the contact', 'Kiểm tra người nhận'),
      t('Use a trusted contact for the person who requested the refund. A similar display name is not enough.', 'Dùng kênh liên hệ đã biết của người đề nghị hoàn tiền. Trùng tên hiển thị vẫn chưa đủ.'),
    ] : [
      t('Check the whole batch', 'Kiểm tra cả đợt'),
      t('The wording must be true of every request. Consider what the group already knows from timing and earlier messages.', 'Câu trả lời phải đúng với mọi đề nghị. Hãy tính cả điều nhóm đã biết qua thời điểm và các tin nhắn trước.'),
    ],
    contact: [
      t('Verify the contact first', 'Xác minh liên hệ trước'),
      t('Confirm the account through a separate trusted channel. Keep names, receipts and payment links out of the group.', 'Xác minh tài khoản qua một kênh tin cậy khác. Giữ tên, biên nhận và đường dẫn thanh toán ngoài nhóm chat.'),
    ],
    narrow: [
      t('Keep this out of the group', 'Đừng gửi vào nhóm'),
      t('One request might stand out, or the stages may differ. If the requester needs an update, confirm their contact first.', 'Có thể lộ một đề nghị hoặc các khoản chưa cùng trạng thái. Nếu người đề nghị cần biết, hãy xác minh liên hệ của họ trước.'),
    ],
    private: [
      t('Reply privately', 'Nhắn riêng'),
      t('Use the verified conversation. Check the account again before pasting. Messages can still be forwarded.', 'Dùng cuộc trò chuyện đã xác minh. Kiểm tra lại tài khoản trước khi dán. Người đọc vẫn có thể chuyển tiếp tin nhắn.'),
    ],
    group: [
      t('One update for the batch', 'Một tin cho cả đợt'),
      t('Avoid replying to a named message, attaching a receipt or sharing a transaction link. Timing may still give clues.', 'Tránh trả lời trực tiếp tin có tên riêng, đính kèm biên nhận hoặc đường dẫn giao dịch. Thời điểm vẫn có thể để lộ manh mối.'),
    ],
  }
  const [heading, reason] = guidance[result]
  const ask = (index, field, label, values, names) => `<fieldset class="reply-question">
    <legend><span aria-hidden="true">0${index}</span>${label}</legend>
    <div class="reply-options">${values.map((value,i) => {
      const checked = state[field] === value
      return `<button type="button" data-reply="${field}" data-option="${value}" id="rp-${value}" aria-pressed="${checked}"><i aria-hidden="true">${checked ? icon('check',15) : ''}</i>${names[i]}</button>`
    }).join('')}</div></fieldset>`
  const check = !needsCheck ? '' : audience === 'member'
    ? ask(3,'check',t('Did you verify their contact?', 'Bạn đã xác minh liên hệ của họ?'),checks.member,
      t(['Yes, independently','Not yet'],['Đã kiểm tra qua kênh khác','Chưa xác minh']))
    : ask(3,'check',t('Same stage for everyone, with no one singled out?', 'Cùng trạng thái và không lộ riêng ai?'),checks.group,
      t(['Yes, the entire batch','One case or mixed stages','Unsure'],['Đúng, cả đợt','Một người hoặc khác trạng thái','Chưa rõ']))
  const label = ready ? result === 'group' ? t('Group chat', 'Nhóm chat') : t('Direct message', 'Tin nhắn riêng')
    : ['ledger','hold','narrow','contact'].includes(result) ? t('Hold', 'Tạm dừng') : t('Before sharing', 'Trước khi gửi')
  const body = message ? `<blockquote id="reply-note" tabindex="0">${message}</blockquote>
    <div class="reply-select"><button class="action" id="reply-select" type="button">${icon('note',17)}${t('Select text','Chọn nội dung')}</button>
    <span id="reply-tip" role="status">${t('Check the chat before pasting.', 'Kiểm tra đúng nơi trước khi dán.')}</span></div>` :
    result === 'narrow' ? `<button type="button" data-reply="audience" data-option="member" class="action" id="rp-instead">${t('Check a private reply', 'Thử nhắn riêng')} ${icon('arrow',17)}</button>` : ''
  return `<div class="reply-desk">
    <section class="intro">
      <p class="eyebrow"><i></i>${t('AnomaPay · Treasurer’s desk','AnomaPay · Bàn thủ quỹ')}</p>
      <h1>${t('Who needs <em>an update?</em>', 'Nên báo <em>cho ai?</em>')}</h1>
      <p>${t('Choose a channel and draft a refund update. No personal details needed. Nothing is sent.', 'Chọn nơi phản hồi và soạn tin hoàn tiền. Không cần nhập thông tin cá nhân. Ứng dụng không gửi tin.')}</p>
    </section>
    <div class="reply-layout">
      <section class="reply-form" aria-label="${t('Reply checks','Kiểm tra trước khi nhắn')}">
        ${ask(1,'stage',t('What does the ledger confirm?', 'Sổ nội bộ xác nhận bước nào?'),stages,
          t(['Not checked','Request received','In review','Processed'],['Chưa kiểm tra','Đã nhận đơn','Đang xét','Đã xử lý']))}
        ${!hasStage ? '' : ask(2,'audience',t('Who needs to know?', 'Ai cần biết?'),audiences,
          t(['Requester','Whole group','No clear need'],['Người đề nghị','Cả nhóm','Chưa rõ nhu cầu']))}
        ${check}
        <div class="reply-tools"><button data-reply="reset" id="rp-reset" type="button">${icon('reset',16)}${t('Start over','Làm lại')}</button>
          <a href="#context">${t('Try two example weeks', 'Thử hai tuần mẫu')}${icon('arrow',15)}</a></div>
      </section>
      <section class="reply-preview ${ready ? 'ready' : ''}" aria-labelledby="reply-heading" id="reply-output" data-state="${result}">
        <div class="reply-rail"><span>${icon(result === 'group' ? 'chat' : 'lock',17)}${label}</span><small>${t('Local draft','Bản nháp tại máy')}</small></div>
        <div class="reply-paper">
          <h2 id="reply-heading">${heading}</h2>
          <p id="reply-reason">${reason}</p>
          ${body}
        </div>
        <div class="reply-tail">${icon('receipt',18)}${t('Keep the receipt in your restricted ledger.', 'Giữ biên nhận trong sổ nội bộ.')}</div>
      </section>
    </div>
    <div class="reply-bottom">
      <a href="#learn">${t('← Back to rehearsal', '← Về mô phỏng')}</a>
      <p>${t('This guide uses your answers. It cannot verify a ledger, payment or contact.', 'Hướng dẫn dựa trên lựa chọn của bạn. Ứng dụng không kiểm tra được sổ, giao dịch hay danh tính.')}</p>
    </div>
  </div>`
}
