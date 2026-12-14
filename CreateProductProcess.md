## **1\. Làm carousel**

**Bước 1 — Tìm nội dung tham khảo**

Lên ***Douyin, TikTok và RedNote*** tìm các bài hoặc video về chủ đề tóc. Có thể tìm bằng các từ khóa: *rụng tóc, haircare, hair routine, nang tóc, chăm sóc tóc, hair, longhair*

Khi tìm, lưu lại những nội dung có **ý tưởng hay, cách kể chuyện cuốn hoặc hình ảnh phù hợp**. Đó sẽ là tư liệu để AI hiểu mình muốn làm theo hướng nào.

**Bước 2 — Đưa tư liệu cho Claude và ChatGPT**

Gửi phần research đã chọn cho **cả Claude lẫn ChatGPT** để hai bên đều có cùng bối cảnh. Sau đó giao việc:

* **Claude:** lên kịch bản carousel, chia nội dung theo từng slide, rồi viết prompt tạo ảnh cho từng slide.  
* **ChatGPT:** nhận prompt từ Claude và tạo ảnh.

Có thể nhắn Claude như này:

> “Đây là các nội dung tao đã research. Hãy tham khảo cách triển khai ý tưởng, rồi viết kịch bản carousel kể chuyện về \[chủ đề\]. Chia rõ nội dung và hình ảnh của từng slide. Sau đó viết prompt chi tiết cho ChatGPT tạo ảnh từng slide, bảo đảm nhân vật và phong cách hình ảnh nhất quán.”

**Bước 3 — Tạo ảnh và kiểm tra**

Copy prompt Claude viết sang ChatGPT để tạo ảnh. Xem từng slide có **đúng câu chuyện, đúng sản phẩm, đúng nhân vật** không; slide nào sai thì chỉnh prompt của slide đó và tạo lại (input hình ảnh sản phẩm để LOCK)

Nói ngắn gọn: **research → Claude viết kịch bản và prompt → ChatGPT tạo ảnh → kiểm tra, sửa ảnh.**

## **2\. Làm video**

**Bước 1 — Chuẩn bị ảnh đầu vào**

Chuẩn bị ảnh tham chiếu cho những gì cần xuất hiện trong video:

* **Nhân vật:** gương mặt, tóc, trang phục cần giữ đúng.  
* **Bối cảnh:** nơi câu chuyện diễn ra.  
* **Sản phẩm:** đúng bao bì và kích thước muốn hiển thị.  
* **Góc quay**

**Bước 2 — Viết rõ kịch bản video sẽ diễn ra như thế nào**

Trước khi nhờ Claude viết prompt, mô tả **từng hành động và thứ tự chuyển cảnh**. Ví dụ:

> “Đầu video, sản phẩm rơi vào giỏ. Sau đó chuyển sang cảnh cô gái cầm chai dầu gội và sử dụng sản phẩm.”

Càng nói rõ hành động nào xảy ra trước, hành động nào xảy ra sau, Claude càng dễ viết prompt bám sát ý mình.

**Bước 3 — Nhờ Claude viết prompt cho Higgsfield**

Gửi cho Claude ảnh đầu vào, mô tả video và [**file cấu trúc prompt 14 tầng**](https://drive.google.com/file/d/1aRYZU4-2nQiUeYhSZze3dxhz3Yw65__Z/view?usp=drive_link). Yêu cầu Claude viết một prompt hoàn chỉnh để đưa vào ***Higgsfield***. Có thể nhắn:

> “\[kịch bản bước 2\] Dựa trên các ảnh tham chiếu và kịch bản tao gửi, viết prompt video hoàn chỉnh cho Higgsfield theo cấu trúc 14 tầng trong file đính kèm. Mô tả rõ từng cảnh, hành động, chuyển cảnh và những chi tiết phải giữ đúng ở nhân vật, bối cảnh, sản phẩm. Nếu có thêm chi tiết ngoài kịch bản của tao thì phải báo tao biết”

**Bước 4 — Tạo video**

Đưa **prompt của Claude \+ ảnh đầu vào** vào Higgsfield, chọn **Seedance 2.5 hoặc Tool mình cần (Seedance 2.5 cho sáng tạo/Higgfield Genjutsu thay thế hình ảnh nhân vật-sản phẩm mà vid có sẵn muốn thay thế)** rồi generate. Khi chọn độ phân giải (480p, 720p hay 1080p), độ phân giải càng cao thì ảnh càng thật và hành động mượt hơn.

***\* Lưu ý:*** 

- Vid trên 10s, thường có vài cảnh bị lỗi sẽ cần generate lại và hậu kì bằng Capcut cắt ghép lại cho mượt hơn.  
- Hình ảnh tham chiếu input phải đúng, rõ thì output vid mới đúng y chang

**Bước 5 — Xử lý nếu video bị lỗi**

* **Lần 1 lỗi:** chạy lại **đúng prompt và ảnh đầu vào đó** thêm một lần, vì hai lần generate có thể cho kết quả khác nhau.  
* **Lần 2 vẫn lỗi:** gửi **video bị lỗi** cho Claude, chỉ rõ lỗi ở cảnh nào và yêu cầu nó tìm đoạn prompt gây hiểu sai. Sau đó bảo Claude **viết lại toàn bộ prompt hoàn chỉnh**, để mình copy một lần sang Higgsfield và tạo lại.

Ví dụ câu nhắn:

> “Đây là video tạo ra từ prompt trước. Ở cảnh \[số cảnh\], sản phẩm bị đổi bao bì và tay nhân vật bị méo. Hãy xem lỗi nằm ở phần nào của prompt, sửa lại để giữ đúng ảnh tham chiếu, rồi gửi tao **một bản prompt hoàn chỉnh**.”

> ⇒ Với carousel, **Claude lo kịch bản và prompt, ChatGPT tạo ảnh**. Với video, **Claude viết prompt 14 tầng từ kịch bản và ảnh tham chiếu, Higgsfield tạo video**; nếu lỗi hai lần thì đưa video lỗi lại cho Claude sửa prompt.

> 

			  
			  
			

| STT | Tool | Tiền |
| :---: | :---: | :---: |
| 1 | Chat GPT | **Trân** 527.500 VND**Trúc** 522.500 VND |
| 2 | Claude | 22.22 USD |
| 3 | Higgfield (1000 credits cho 5 video trên 10s đã bao gồm sửa) | **Trúc**: 49 USD **Trân**: 29 USD (Black friday) |
| 4 | Capcut pro (hậu kì) | 222.000 VND |

**Chat GPT: khoảng 5-10 phút (đã bao gồm đã fix asset)**  
**Higgfield: 1 assets**

| Loại video | Thời gian gen ước tính |
| :---: | :---: |
| Video ≤ 10 giây, gen đạt ngay lần đầu | 3–5 phút |
| Video ≤ 10 giây, cần gen lại để chỉnh cảnh | Hơn 5 phút, tùy mức độ chỉnh sửa |
| Video ≥ 15 giây hoặc có nhiều input | 10–20 phút, có thể lâu hơn |

**Lưu ý:** 

**Nội dung dính bản quyền:** Nếu prompt hoặc hình ảnh đầu vào có logo hay hình ảnh vi phạm bản quyền, Higgsfield vẫn xử lý trong khoảng 5–10 phút rồi mới báo lỗi và không tạo video

