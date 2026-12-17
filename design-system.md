# Design system

IDA Pro, Linear và GitHub Dark: nền graphite, gần như đơn sắc, một màu amber để nhận diện. Dựa trên concept trong `design-review/`.

## Nguyên tắc

1. **Không có gì giả.** Khung ở hero là một chương trình chạy được. Địa chỉ, toán hạng, kích thước đều lấy từ `lib/elf.ts`, không gõ tay vào component. Mũi tên ↗ chỉ hiện khi link mở được.
2. **Amber là màu nhận diện,** dành cho hành động chính và thứ đang được chọn hoặc đang chạy. Không dùng để trang trí.
3. **Các màu khác thuộc về code:** dây nối và cú pháp.
4. **Mono chỉ dành cho code và byte.** Còn lại dùng Geist.
5. **Chỉ một khung.** Cửa sổ disassembler là khối duy nhất có viền bao. Các phần khác tách nhau bằng khoảng trắng và đường kẻ 1px, không card, không badge, không thanh phần trăm.

Tránh: matrix rain, glitch, neon xanh lá, hình hacker mặc hoodie, chữ tự gõ bắt người xem chờ.

## Màu

| Token | Giá trị | Dùng cho |
| --- | --- | --- |
| `--bg` | `#0A0C0F` | Nền trang |
| `--panel`, `--panel-2` | `#101318`, `#151920` | Thanh của khung, khối lệnh |
| `--line`, `--line-strong` | `#1D222A`, `#2B323D` | Đường kẻ, viền, dây chưa chạy |
| `--text`, `--mute` | `#E3E6EB`, `#8E97A5` | Chữ chính, chữ phụ |
| `--faint` | `#5A6372` | Byte chưa giải mã, offset. Không dùng cho nội dung cần đọc |
| `--accent` | `#EEBB72` | Nút chính, mục đang xem, lệnh đang chạy, mũi tên |
| `--taken` | `#5AA87C` | Nhánh nhảy (quy ước của IDA) |
| `--not-taken` | `#D4655C` | Nhánh không nhảy |
| `--jump` | `#6D94D6` | Nhảy không điều kiện, dây project, timeline |

## Khung disassembler

- Ba chế độ xem cùng một chương trình: Graph, Assembly, Hex. Graph luôn quyết định chiều cao nên đổi chế độ không làm trang nhảy.
- Khối `setup`, `print`, `exit` gập sẵn, bấm vào để mở. Dây tự vẽ lại theo vị trí khối.
- Trên điện thoại chỉ hiện khối đầu và nút "Explore control flow", để Projects lên gần đầu trang.
- Các component khác điều khiển chương trình qua `sendToProgram` trong `components/hero/command.ts`.

## Tên ở hero

- Các byte của `vanhxyz.elf` nằm sẵn trong nét chữ. Một thấu kính nhỏ đi theo con trỏ và để lộ chúng, tâm thấu kính màu amber. Rời chuột thì byte mờ dần. Trên điện thoại, chạm vào tên để mở thấu kính trong chốc lát.
- Chữ đang được trỏ làm sáng byte của chính nó trong bảng bộ nhớ bên dưới (`V` là `56`).
- Khi vòng lặp giải mã chạy, thấu kính quét ngang tên một lượt. Chạy dưới debugger thì không có gì được giải mã, nên không quét.
- Thẻ `h1` chỉ chứa tên. Các lớp byte lấy chữ từ thuộc tính `data-name`, không thêm văn bản vào trang.

## Every file has a shape

- Ba cách nhìn cùng một file thật: nén lại, phần mã máy, phần chuỗi ký tự. Mỗi điểm là ba byte liên tiếp. Điểm cộng sáng, nên chỗ nào sáng là bộ ba byte đó lặp lại nhiều.
- Cuộn qua đoạn văn nào thì đám mây chuyển sang hình của đoạn đó. Kéo để xoay.
- Số "bits per byte" là entropy tính lúc lấy mẫu, không gõ tay.
- Không có WebGL thì chỉ còn phần chữ, vẫn đọc được đủ ý.

## Every call leaves a frame

- Một chương trình thật thứ hai, `call.elf`: `_start` gọi `decode` để giải mã chữ cái đầu của tên, rồi thoát với mã là chữ đó. Trên Linux, `./call.elf; echo $?` in ra đúng con số trang nêu.
- Cửa sổ có ba khung như debugger: lệnh, thanh ghi, stack. Vạch amber là lệnh vừa chạy, mũi tên là lệnh kế tiếp. Giá trị vừa đổi có màu amber. Dòng mà return address trỏ về được đánh dấu xanh khi địa chỉ đó còn trên stack.
- Mọi trạng thái hiển thị đều do `lib/call.ts` chạy chương trình mà ra, không gõ tay. Địa chỉ stack ghi theo độ lệch so với `rsp` lúc bắt đầu, vì địa chỉ thật đổi mỗi lần chạy.
- Chương trình tự chạy một lượt khi cuộn tới, sau đó chờ bấm Back, Step, Run hoặc phím mũi tên.
- Trên điện thoại khung lệnh cao 8 dòng và tự cuộn theo lệnh đang chạy, để cả cửa sổ vừa một màn hình.

## Skills

- Phía trên danh sách kỹ năng có một dải logic analyzer. Trỏ vào kỹ năng nào thì tên của nó chạy qua dây dưới dạng tín hiệu UART (8 bit dữ liệu, không parity, 1 stop bit, bit thấp đi trước), và hàng ô phía trên giải mã lại thành từng ký tự.
- Sóng được tính từ mã ASCII của từng chữ, nên đọc ngược lại bằng tay ra đúng tên. Không có mức tín hiệu nào vẽ cho đẹp.
- Trong lúc giải mã, tiêu đề của kỹ năng đó sáng lên từng chữ theo cùng nhịp: chữ đã đọc, chữ đang tới (amber), chữ chưa tới (mờ).
- Màn hình rộng: kỹ năng đầu tiên tự chạy một lần khi cuộn tới. Điện thoại: dải nằm dính dưới header và đi theo kỹ năng đang đọc.

## Tools

- Cuộn tới lưới công cụ chính thì một lớp bụi amber tụ lại thành hình từng icon, rồi icon thật thay vào. Cuộn ngược lên thì bụi tản ra lại.
- Rê chuột (hoặc chạm) vào một công cụ: icon của nó tan thành điểm rồi ráp lại. Việc làm sáng các chỗ nhắc tới công cụ đó vẫn như cũ.
- Hình các điểm được đọc từ chính sprite icon lúc chạy, nên đổi icon trong dữ liệu là hiệu ứng đổi theo.
- Không có WebGL, sprite không tải được, hoặc người xem bật giảm chuyển động: icon hiện sẵn như bình thường.

## Chuyển động

- **Hero:** chương trình tự chạy một lần lúc tải trang. "Run under a debugger" cho thấy nhánh còn lại.
- **Projects:** dây nối project với công cụ sáng lên ở hàng đang đọc và hàng đang được rê chuột.
- **Timeline:** dây chạy xuống theo tiến độ cuộn.
- **Công cụ và thanh ghi:** rê vào một cái thì mọi chỗ nhắc tới nó sáng lên.
- **Giảm chuyển động:** hero hiện ngay trạng thái đã chạy xong, thấu kính hiện và tắt tức thì, đám mây không tự xoay và nhảy thẳng sang hình mới, `call.elf` không tự chạy, dải tín hiệu hiện ngay sóng đã vẽ xong và bụi công cụ không xuất hiện. Các thay đổi khác diễn ra tức thì.
