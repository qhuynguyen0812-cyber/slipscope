// Copy lives beside its translation so the model and questions stay identical.
export const scenes = {
  inside: [
    [
      'The transfer hides four details.',
      'A public observer sees contract activity and timing. The sender, recipient, amount and token of an internal AnomaPay transfer stay out of plain view.',
    ],
    [
      'Giao dịch che bốn chi tiết.',
      'Người xem vẫn thấy thời điểm và hoạt động của hợp đồng. Khi chuyển nội bộ AnomaPay, họ không đọc được người gửi, người nhận, số tiền và loại token.',
    ],
  ],
  deposit: [
    [
      'Entry leaves a public trace.',
      'This separate deposit shows the funding wallet and ERC-20 transfer. It doesn’t establish who later receives a private payment.',
    ],
    [
      'Lúc nạp có dấu vết công khai.',
      'Ví nạp và giao dịch token ERC-20 hiện công khai trong ví dụ riêng này. Từ đó chưa thể kết luận ai sẽ nhận tiền khi chuyển nội bộ.',
    ],
  ],
  withdraw: [
    [
      'The exit is public too.',
      'This separate withdrawal shows its destination wallet, amount and token. A similar amount or time is a clue, never proof of a link.',
    ],
    [
      'Rút ra cũng để lại dấu vết.',
      'Ví đích, số tiền và token hiện công khai trong ví dụ rút tiền riêng này. Trùng số tiền hoặc thời gian chưa chứng minh hai giao dịch liên quan.',
    ],
  ],
  service: [
    [
      'The prover sees the inputs.',
      'AnomaPay’s current proving service temporarily sees data about both parties, token and amount. These references are not legal names. The inputs grant no spending authority.',
    ],
    [
      'Bên tạo bằng chứng thấy dữ liệu đầu vào.',
      'Dịch vụ hiện tại của AnomaPay tạm thấy dữ liệu về hai bên, loại token và số tiền. Đây là thông tin tham chiếu, chưa chắc là tên thật. Dữ liệu này không cấp quyền chi tiêu.',
    ],
  ],
  image: [
    [
      'A screenshot can undo the privacy.',
      'This fictional screenshot names both parties and shows the expense. Anyone in the chat can forward it, even when the transfer itself is shielded.',
    ],
    [
      'Một ảnh có thể làm lộ cả bốn mục.',
      'Ảnh minh họa ghi hai bên và số tiền hoàn. Ai trong nhóm cũng có thể chuyển tiếp ảnh dù giao dịch nội bộ được bảo vệ.',
    ],
  ],
  note: [
    [
      'Four fewer details in the chat.',
      'Only the status is in the note. Timing and context can still give clues. Keep records in the restricted ledger and confirm privately with the recipient.',
    ],
    [
      'Tin nhắn mới ẩn cả bốn mục.',
      'Lời nhắn chỉ nêu trạng thái. Thời gian và ngữ cảnh vẫn có thể gợi ý. Lưu biên nhận vào sổ giới hạn quyền xem và xác nhận riêng với người nhận.',
    ],
  ],
}

export const quiz = {
  audience: [
    [
      'Who can currently see inputs for a shielded AnomaPay send?',
      [
        'Every BSC explorer user',
        'The proving service during processing',
        'Nobody, even during processing',
      ],
      'The proving service receives the specific witness data it needs. An explorer shows public activity.',
    ],
    [
      'Ai có thể thấy dữ liệu đầu vào của lần chuyển nội bộ AnomaPay?',
      ['Mọi người xem BSC', 'Dịch vụ tạo bằng chứng khi xử lý', 'Không ai, kể cả lúc xử lý'],
      'Dịch vụ tạo bằng chứng nhận dữ liệu cần cho lần chuyển này. Trang tra cứu chỉ hiển thị hoạt động công khai.',
    ],
  ],
  group: [
    [
      'The club asks whether the refund was handled. What reveals the least?',
      [
        'A receipt showing Mai and the amount',
        'A public withdrawal link',
        'A status note without names or amounts',
      ],
      'Give the group only what it needs. Keep the accounting evidence in the restricted ledger.',
    ],
    [
      'Nhóm hỏi khoản hoàn đã xử lý chưa. Cách nào tiết lộ ít nhất?',
      [
        'Ảnh có tên Mai và số tiền',
        'Liên kết rút tiền công khai',
        'Tin báo trạng thái không kèm tên hay số tiền',
      ],
      'Chỉ báo điều nhóm cần biết. Giữ chứng từ trong sổ có giới hạn quyền xem.',
    ],
  ],
  check: [
    [
      'Two Pay Addresses pass the format check, but differ. What now?',
      ['Pause and confirm via a trusted channel', 'Use the newer copy', 'Trust the matching prefix'],
      'A valid checksum can belong to a different address. Verify the full address with the recipient independently.',
    ],
    [
      'Hai Pay Address đều đúng định dạng nhưng khác nhau. Bạn làm gì?',
      ['Dừng và xác nhận lại qua kênh tin cậy', 'Dùng bản mới hơn', 'Tin vào đoạn đầu giống nhau'],
      'Địa chỉ khác vẫn có thể có mã kiểm tra hợp lệ. Hãy xác nhận toàn bộ địa chỉ trực tiếp với người nhận qua kênh độc lập.',
    ],
  ],
  activity: [
    [
      'A public event has three commitments. What does that establish?',
      ['Three people got paid', 'The club sent 48 USDT', 'The action recorded three commitments'],
      'Commitments are protocol records. They do not tell you how many people received a payment.',
    ],
    [
      'Một sự kiện công khai có ba cam kết. Có thể kết luận điều gì?',
      ['Ba người nhận tiền', 'Câu lạc bộ gửi 48 USDT', 'Thao tác ghi nhận ba cam kết'],
      'Cam kết là bản ghi của giao thức. Không thể suy ra số người nhận từ số cam kết.',
    ],
  ],
}

// No interpolation from the rehearsal, address fields, URL or clipboard.
export const updates = Object.freeze({
  requested: Object.freeze([
    'Reimbursement request received. We’ll follow up privately.',
    'Đã nhận đề nghị hoàn tiền. Nhóm phụ trách sẽ phản hồi riêng.',
  ]),
  review: Object.freeze([
    'Reimbursement under review. Please send supporting documents privately.',
    'Đang xét đề nghị hoàn tiền. Vui lòng gửi chứng từ qua kênh riêng.',
  ]),
  processed: Object.freeze([
    'Reimbursement processed. Please confirm receipt privately.',
    'Đã xử lý khoản hoàn. Vui lòng xác nhận riêng khi nhận được tiền.',
  ]),
})
