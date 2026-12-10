import {
  ADDRESS,
  BANK_ACCOUNT,
  BANK_HOLDER,
  BANK_NAME,
  BUSINESS,
  LEGAL_NAME,
  RETURN_ADDRESS,
  TAX_CODE,
} from "@/lib/businessInfo";

/**
 * Nội dung các trang chính sách công bố trên website (bản tiếng Việt là bản
 * có giá trị pháp lý). Các trang này cũng là bản chụp nộp kèm hồ sơ thông báo
 * website TMĐT bán hàng với Bộ Công Thương.
 */

export type PolicyBlock = string | { list: string[] };

export type PolicySection = {
  title: string;
  blocks: PolicyBlock[];
};

export type Policy = {
  path: string;
  title: string;
  description: string;
  h1: string;
  ogImage: string;
  intro: string[];
  sections: PolicySection[];
};

export const POLICY_EFFECTIVE_DATE = "10/12/2026";

const SELLER = `${LEGAL_NAME} (thương hiệu ${BUSINESS.brand}, sau đây gọi là "FTS" hoặc "chúng tôi")`;

const CONTACT_LIST = [
  `Hotline / Zalo: ${BUSINESS.phone} (${BUSINESS.workingHours})`,
  `Email: ${BUSINESS.email}`,
  `Form liên hệ: trang Liên hệ trên website ${BUSINESS.website}`,
  `Địa chỉ: ${ADDRESS}`,
];

const OWNER_SECTION: PolicySection = {
  title: "Thông tin đơn vị chủ quản website",
  blocks: [
    {
      list: [
        `Tên đơn vị: ${LEGAL_NAME}`,
        `Mã số thuế: ${TAX_CODE}`,
        `Địa chỉ: ${ADDRESS}`,
        `Người đại diện: ${BUSINESS.representative} – ${BUSINESS.representativeTitle}`,
        `Điện thoại: ${BUSINESS.phone} – Email: ${BUSINESS.email}`,
      ],
    },
  ],
};

/* ------------------------------------------------------------------ */
/* 1. Chính sách bảo mật                                               */
/* ------------------------------------------------------------------ */

export const privacyPolicy: Policy = {
  path: "/chinh-sach-bao-mat",
  title: "Chính sách bảo mật thông tin khách hàng",
  description:
    "Cách FROM THE STRESS thu thập, sử dụng, lưu trữ và bảo vệ thông tin cá nhân của khách hàng.",
  h1: "CHÍNH SÁCH BẢO MẬT THÔNG TIN KHÁCH HÀNG",
  ogImage: "/images/og_baoMat.jpg",
  intro: [
    `${SELLER} tôn trọng và cam kết bảo vệ thông tin cá nhân của khách hàng theo Luật Bảo vệ quyền lợi người tiêu dùng, Luật Thương mại điện tử, Luật Bảo vệ dữ liệu cá nhân và các văn bản hướng dẫn. Khi truy cập website, đăng ký tài khoản hoặc đặt hàng, bạn đồng ý với chính sách dưới đây.`,
  ],
  sections: [
    {
      title: "1. Mục đích thu thập thông tin",
      blocks: [
        "Chúng tôi thu thập thông tin cá nhân chỉ để:",
        {
          list: [
            "Tiếp nhận, xác nhận, xử lý và giao đơn hàng;",
            "Liên hệ khi cần xác minh đơn hàng, thông báo tình trạng giao hàng, đổi trả, hoàn tiền;",
            "Quản lý tài khoản thành viên, mã giới thiệu và chương trình đối tác (affiliate), bao gồm việc chi trả hoa hồng;",
            "Giải quyết phản ánh, khiếu nại của khách hàng;",
            "Gửi thông tin ưu đãi, sản phẩm mới — chỉ khi bạn đồng ý và bạn có thể từ chối bất cứ lúc nào;",
            "Thống kê, cải thiện chất lượng website và dịch vụ (dữ liệu ở dạng tổng hợp, không định danh).",
          ],
        },
      ],
    },
    {
      title: "2. Phạm vi thông tin thu thập",
      blocks: [
        {
          list: [
            "Thông tin đặt hàng: họ tên, số điện thoại, email, địa chỉ nhận hàng, ghi chú đơn hàng;",
            "Thông tin tài khoản: họ tên, email, số điện thoại, mật khẩu (được mã hoá, nhân viên FTS không thể xem);",
            "Thông tin đối tác affiliate: thông tin tài khoản ngân hàng nhận hoa hồng do bạn cung cấp;",
            "Dữ liệu kỹ thuật: địa chỉ IP, loại trình duyệt, trang đã xem, cookie và dữ liệu phân tích (Google Analytics).",
          ],
        },
        "FTS không thu thập và không lưu trữ thông tin thẻ ngân hàng, thẻ tín dụng của khách hàng trên website.",
      ],
    },
    {
      title: "3. Thời gian lưu trữ",
      blocks: [
        "Thông tin được lưu trữ cho đến khi khách hàng yêu cầu huỷ tài khoản hoặc xoá dữ liệu. Riêng thông tin đơn hàng và chứng từ giao dịch được lưu trong thời hạn pháp luật về kế toán, thuế yêu cầu. Hết thời hạn lưu trữ, dữ liệu sẽ được xoá hoặc ẩn danh hoá.",
      ],
    },
    {
      title: "4. Những người hoặc tổ chức có thể được tiếp cận thông tin",
      blocks: [
        "FTS không bán, trao đổi hay cho thuê thông tin cá nhân của khách hàng. Thông tin chỉ được chia sẻ trong phạm vi cần thiết với:",
        {
          list: [
            "Đơn vị vận chuyển: họ tên, số điện thoại, địa chỉ nhận hàng để giao hàng;",
            "Nhà cung cấp dịch vụ hạ tầng (máy chủ, lưu trữ, gửi email, phân tích website) — các bên này chỉ được xử lý dữ liệu theo chỉ dẫn của FTS và có nghĩa vụ bảo mật;",
            "Cơ quan nhà nước có thẩm quyền khi có yêu cầu theo quy định của pháp luật.",
          ],
        },
      ],
    },
    {
      title: "5. Cam kết bảo mật",
      blocks: [
        {
          list: [
            "Website sử dụng kết nối mã hoá HTTPS; mật khẩu tài khoản được mã hoá một chiều;",
            "Chỉ nhân sự có trách nhiệm mới được truy cập dữ liệu khách hàng, và chỉ trong phạm vi công việc;",
            "Không sử dụng thông tin cho mục đích khác với mục đích đã thông báo khi chưa có sự đồng ý của khách hàng;",
            "Khi phát hiện sự cố rò rỉ dữ liệu, FTS sẽ thông báo cho khách hàng bị ảnh hưởng và cơ quan chức năng theo quy định, đồng thời áp dụng biện pháp khắc phục.",
          ],
        },
        "Khách hàng có trách nhiệm tự bảo mật mật khẩu tài khoản của mình và thông báo ngay cho FTS khi phát hiện tài khoản bị sử dụng trái phép.",
      ],
    },
    {
      title: "6. Quyền của khách hàng đối với dữ liệu cá nhân",
      blocks: [
        "Bạn có quyền xem, chỉnh sửa thông tin trong mục Tài khoản; yêu cầu FTS cung cấp, chỉnh sửa, xoá dữ liệu cá nhân; rút lại sự đồng ý nhận thông tin quảng cáo; và khiếu nại khi quyền lợi bị vi phạm. FTS sẽ phản hồi yêu cầu trong vòng 72 giờ làm việc kể từ khi nhận được.",
        "Bạn có thể tắt cookie trong cài đặt trình duyệt; khi đó một số chức năng của website (ví dụ: đăng nhập, giỏ hàng) có thể không hoạt động đầy đủ.",
      ],
    },
    {
      title: "7. Đầu mối tiếp nhận và giải đáp",
      blocks: [{ list: CONTACT_LIST }],
    },
    OWNER_SECTION,
  ],
};

/* ------------------------------------------------------------------ */
/* 2. Cơ chế giải quyết phản ánh, khiếu nại                            */
/* ------------------------------------------------------------------ */

export const complaintPolicy: Policy = {
  path: "/chinh-sach-khieu-nai",
  title: "Phương thức tiếp nhận và giải quyết phản ánh, khiếu nại",
  description:
    "Kênh tiếp nhận, quy trình và thời hạn giải quyết phản ánh, khiếu nại của khách hàng tại FROM THE STRESS.",
  h1: "TIẾP NHẬN VÀ GIẢI QUYẾT PHẢN ÁNH, KHIẾU NẠI",
  ogImage: "/images/og_image.jpg",
  intro: [
    `${SELLER} luôn lắng nghe và có trách nhiệm tiếp nhận, giải quyết mọi phản ánh, yêu cầu, khiếu nại liên quan đến sản phẩm, đơn hàng và giao dịch trên website.`,
  ],
  sections: [
    {
      title: "1. Kênh tiếp nhận",
      blocks: [
        "Khách hàng có thể gửi phản ánh, khiếu nại qua một trong các kênh sau:",
        { list: CONTACT_LIST },
        "Hình thức hỗ trợ trực tuyến: nhắn tin Zalo, gọi hotline, email và form liên hệ trên website. Ngoài giờ làm việc, tin nhắn và email vẫn được tiếp nhận và phản hồi vào đầu giờ làm việc kế tiếp.",
      ],
    },
    {
      title: "2. Thông tin cần cung cấp",
      blocks: [
        {
          list: [
            "Họ tên, số điện thoại đã dùng để đặt hàng;",
            "Mã đơn hàng (in trong email xác nhận đơn hàng);",
            "Nội dung phản ánh, khiếu nại và yêu cầu cụ thể;",
            "Hình ảnh, video sản phẩm/kiện hàng (nếu liên quan đến chất lượng, giao sai, giao thiếu hoặc hư hỏng).",
          ],
        },
      ],
    },
    {
      title: "3. Quy trình và thời hạn giải quyết",
      blocks: [
        {
          list: [
            "Bước 1 – Tiếp nhận: FTS xác nhận đã nhận khiếu nại trong vòng 24 giờ (trong giờ làm việc).",
            "Bước 2 – Xác minh: FTS kiểm tra đơn hàng, đối chiếu với đơn vị vận chuyển và trao đổi với khách hàng để làm rõ (nếu cần).",
            "Bước 3 – Phản hồi phương án: trong tối đa 03 ngày làm việc kể từ khi nhận đủ thông tin, FTS đưa ra phương án xử lý (đổi sản phẩm, gửi bù, hoàn tiền hoặc phương án khác theo thoả thuận).",
            "Bước 4 – Thực hiện: FTS thực hiện phương án đã thống nhất theo Chính sách đổi trả và hoàn tiền. Toàn bộ quá trình không quá 07 ngày làm việc, trừ trường hợp cần thêm thời gian xác minh với bên thứ ba và đã thông báo cho khách hàng.",
          ],
        },
      ],
    },
    {
      title: "4. Nguyên tắc giải quyết",
      blocks: [
        {
          list: [
            "Ưu tiên thương lượng, hoà giải trên tinh thần tôn trọng và bảo vệ quyền lợi chính đáng của người tiêu dùng;",
            "Trường hợp lỗi thuộc về FTS (sản phẩm lỗi, giao sai, giao thiếu), FTS chịu toàn bộ chi phí phát sinh để khắc phục;",
            "Khiếu nại liên quan đến hàng hoá được xem xét khi khách hàng phản hồi trong thời hạn quy định tại Chính sách đổi trả và hoàn tiền;",
            "Thông tin khiếu nại của khách hàng được bảo mật theo Chính sách bảo mật.",
          ],
        },
      ],
    },
    {
      title: "5. Trường hợp không thoả thuận được",
      blocks: [
        "Nếu hai bên không đạt được thoả thuận, khách hàng có quyền đề nghị tổ chức hoà giải, gửi yêu cầu đến cơ quan quản lý nhà nước về bảo vệ quyền lợi người tiêu dùng (Sở Công Thương nơi cư trú hoặc Bộ Công Thương), hoặc khởi kiện tại Toà án/Trọng tài theo quy định của pháp luật Việt Nam.",
      ],
    },
    OWNER_SECTION,
  ],
};

/* ------------------------------------------------------------------ */
/* 3. Chính sách giá                                                   */
/* ------------------------------------------------------------------ */

export const pricingPolicy: Policy = {
  path: "/chinh-sach-gia",
  title: "Chính sách giá",
  description:
    "Quy định về giá bán, phí vận chuyển, giá khuyến mãi và mã giảm giá tại FROM THE STRESS.",
  h1: "CHÍNH SÁCH GIÁ",
  ogImage: "/images/og_voucher.jpg",
  intro: [
    `Giá sản phẩm trên website do ${SELLER} niêm yết công khai, minh bạch theo quy định về niêm yết giá.`,
  ],
  sections: [
    {
      title: "1. Giá niêm yết",
      blocks: [
        {
          list: [
            "Giá sản phẩm được niêm yết bằng Việt Nam đồng (₫) tại trang sản phẩm;",
            "Giá niêm yết đã bao gồm các loại thuế theo quy định (nếu có), chưa bao gồm phí vận chuyển;",
            "Giá áp dụng cho đơn hàng là giá hiển thị tại thời điểm khách hàng đặt hàng thành công. Nếu giá thay đổi sau khi đơn đã đặt, đơn hàng vẫn giữ nguyên giá cũ.",
          ],
        },
      ],
    },
    {
      title: "2. Phí vận chuyển",
      blocks: [
        {
          list: [
            "Phí giao hàng đồng giá 30.000₫/đơn trên toàn quốc;",
            "Miễn phí giao hàng cho đơn có giá trị sản phẩm từ 500.000₫ trở lên (tính sau khi trừ giảm giá theo chương trình, nếu có);",
            "Phí vận chuyển được hiển thị rõ tại bước thanh toán và trong email xác nhận đơn hàng trước khi khách hàng hoàn tất đặt hàng.",
          ],
        },
      ],
    },
    {
      title: "3. Giá khuyến mãi và mã giảm giá",
      blocks: [
        {
          list: [
            "Giá khuyến mãi theo chương trình (sự kiện, flash sale) được hiển thị cùng giá gốc và thời gian áp dụng; hết thời gian chương trình, sản phẩm trở về giá niêm yết;",
            "Mã giới thiệu/mã giảm giá chỉ áp dụng cho tài khoản đã đăng nhập, theo điều kiện riêng của từng mã và không quy đổi thành tiền mặt;",
            "Mỗi đơn hàng áp dụng tối đa một mã giảm giá, trừ khi chương trình có quy định khác;",
            "Chương trình khuyến mãi được thực hiện theo quy định của pháp luật về khuyến mại.",
          ],
        },
      ],
    },
    {
      title: "4. Trường hợp sai sót về giá",
      blocks: [
        "Trong trường hợp hiếm hoi giá hiển thị sai do lỗi kỹ thuật hoặc nhập liệu (ví dụ: giá thấp bất thường so với giá trị thực), FTS sẽ liên hệ khách hàng trước khi giao hàng để thông báo giá đúng. Khách hàng có quyền chấp nhận giá đúng hoặc huỷ đơn; nếu đã thanh toán, FTS hoàn lại 100% số tiền đã nhận.",
      ],
    },
    {
      title: "5. Hoá đơn",
      blocks: [
        "Khách hàng có nhu cầu xuất hoá đơn vui lòng ghi rõ thông tin xuất hoá đơn trong phần ghi chú khi đặt hàng hoặc liên hệ FTS trong ngày đặt hàng.",
      ],
    },
    OWNER_SECTION,
  ],
};

/* ------------------------------------------------------------------ */
/* 4. Chính sách thanh toán                                            */
/* ------------------------------------------------------------------ */

export const paymentPolicy: Policy = {
  path: "/chinh-sach-thanh-toan",
  title: "Chính sách thanh toán",
  description:
    "Các phương thức thanh toán, đặt cọc Pre-order và bảo đảm an toàn thanh toán tại FROM THE STRESS.",
  h1: "CHÍNH SÁCH THANH TOÁN",
  ogImage: "/images/og_image.jpg",
  intro: [
    `${SELLER} áp dụng các phương thức thanh toán đơn giản, an toàn và minh bạch dưới đây.`,
  ],
  sections: [
    {
      title: "1. Thanh toán khi nhận hàng (COD)",
      blocks: [
        "Áp dụng cho các đơn hàng sản phẩm có sẵn trên toàn quốc. Khách hàng thanh toán toàn bộ giá trị đơn hàng (giá sản phẩm + phí vận chuyển, nếu có) bằng tiền mặt cho nhân viên giao hàng khi nhận hàng. Khách hàng được kiểm tra ngoại quan sản phẩm trước khi thanh toán.",
      ],
    },
    {
      title: "2. Chuyển khoản ngân hàng",
      blocks: [
        "Áp dụng cho khách hàng muốn thanh toán trước, và bắt buộc đối với phần tiền đặt cọc của đơn hàng Pre-order. Thông tin tài khoản nhận tiền duy nhất của FTS:",
        {
          list: [
            `Ngân hàng: ${BANK_NAME}`,
            `Số tài khoản: ${BANK_ACCOUNT}`,
            `Chủ tài khoản: ${BANK_HOLDER}`,
            "Nội dung chuyển khoản: Mã đơn hàng + Số điện thoại đặt hàng (ví dụ: FTS12345 0987654321)",
          ],
        },
        "FTS không yêu cầu khách hàng chuyển tiền vào bất kỳ tài khoản nào khác. Nếu nhận được yêu cầu chuyển khoản vào tài khoản khác, vui lòng liên hệ hotline để xác minh.",
      ],
    },
    {
      title: "3. Đặt cọc đơn hàng Pre-order",
      blocks: [
        {
          list: [
            "Đơn hàng có sản phẩm Pre-order cần chuyển khoản đặt cọc 50% giá trị đơn hàng; số tiền cọc hiển thị tại bước thanh toán và trên trang chi tiết đơn hàng;",
            "Đơn hàng được xác nhận sau khi FTS nhận đủ tiền cọc. Nếu sau 24 giờ chưa nhận được tiền cọc, đơn hàng có thể bị huỷ;",
            "50% còn lại được thanh toán khi nhận hàng (COD) hoặc chuyển khoản trước khi giao;",
            "Nếu FTS không giao được hàng đúng thời gian đã thông báo, khách hàng có quyền huỷ đơn và được hoàn lại 100% tiền cọc.",
          ],
        },
      ],
    },
    {
      title: "4. Xác nhận thanh toán",
      blocks: [
        "Sau khi nhận được tiền chuyển khoản, FTS xác nhận với khách hàng qua email, điện thoại hoặc Zalo trong vòng 24 giờ làm việc. Mọi giao dịch đều được lưu lại để đối soát.",
      ],
    },
    {
      title: "5. An toàn thanh toán",
      blocks: [
        {
          list: [
            "Website không thu thập, không lưu trữ thông tin thẻ ngân hàng, thẻ tín dụng hay mật khẩu tài khoản ngân hàng của khách hàng;",
            "FTS không bao giờ yêu cầu khách hàng cung cấp mã OTP hoặc mật khẩu ngân hàng;",
            "Mọi khoản hoàn tiền được thực hiện theo Chính sách đổi trả và hoàn tiền.",
          ],
        },
      ],
    },
    OWNER_SECTION,
  ],
};

/* ------------------------------------------------------------------ */
/* 5. Điều kiện / hạn chế cung cấp hàng hoá                            */
/* ------------------------------------------------------------------ */

export const termsPolicy: Policy = {
  path: "/dieu-kien-giao-dich",
  title: "Điều kiện giao dịch chung",
  description:
    "Các điều kiện, giới hạn khi mua hàng và sử dụng website FROM THE STRESS.",
  h1: "ĐIỀU KIỆN GIAO DỊCH CHUNG",
  ogImage: "/images/og_image.jpg",
  intro: [
    `Các điều kiện dưới đây áp dụng cho mọi giao dịch mua bán hàng hoá giữa ${SELLER} và khách hàng trên website ${BUSINESS.website}. Khi đặt hàng, khách hàng được hiểu là đã đọc và đồng ý với các điều kiện này cùng các chính sách liên quan.`,
  ],
  sections: [
    {
      title: "1. Hàng hoá kinh doanh",
      blocks: [
        "FTS kinh doanh sản phẩm thời trang và phụ kiện streetwear mang thương hiệu FROM THE STRESS. Thông tin sản phẩm (chất liệu, kích thước, màu sắc, giá, tình trạng còn hàng/Pre-order) được công bố tại từng trang sản phẩm.",
      ],
    },
    {
      title: "2. Điều kiện đối với khách hàng",
      blocks: [
        {
          list: [
            "Khách hàng phải có năng lực hành vi dân sự theo quy định pháp luật; người chưa đủ 18 tuổi cần có sự đồng ý của cha mẹ hoặc người giám hộ khi đặt hàng;",
            "Khách hàng cung cấp thông tin đặt hàng chính xác, đầy đủ và chịu trách nhiệm về thông tin đã cung cấp;",
            "Một số chức năng (mã giới thiệu, lịch sử đơn hàng, chương trình đối tác) yêu cầu đăng ký tài khoản.",
          ],
        },
      ],
    },
    {
      title: "3. Giới hạn về phạm vi cung cấp",
      blocks: [
        {
          list: [
            "Phạm vi địa lý: FTS hiện chỉ giao hàng trong lãnh thổ Việt Nam;",
            "Số lượng: hàng hoá được cung cấp trong giới hạn tồn kho. Với sản phẩm giới hạn hoặc chương trình khuyến mãi, FTS có thể giới hạn số lượng mua trên mỗi khách hàng/đơn hàng và sẽ thông báo rõ trên trang sản phẩm hoặc chương trình;",
            "Sản phẩm Pre-order: được sản xuất/nhập hàng sau khi nhận đặt cọc, thời gian giao dự kiến được thông báo tại trang sản phẩm;",
            "Màu sắc sản phẩm thực tế có thể chênh lệch nhẹ so với hình ảnh do điều kiện ánh sáng chụp và màn hình hiển thị.",
          ],
        },
      ],
    },
    {
      title: "4. Xác nhận và huỷ đơn hàng",
      blocks: [
        {
          list: [
            "Hợp đồng mua bán được xác lập khi FTS gửi email/tin nhắn xác nhận đơn hàng cho khách hàng;",
            "Khách hàng có thể huỷ đơn miễn phí trước khi đơn hàng được bàn giao cho đơn vị vận chuyển bằng cách liên hệ hotline/Zalo;",
            "FTS có quyền từ chối hoặc huỷ đơn hàng trong các trường hợp: sản phẩm hết hàng, sai sót về giá (theo Chính sách giá), thông tin đặt hàng không chính xác/không liên lạc được, hoặc có dấu hiệu gian lận, lạm dụng chương trình khuyến mãi/mã giới thiệu. Khi huỷ, FTS thông báo cho khách hàng và hoàn lại toàn bộ số tiền đã thanh toán (nếu có).",
          ],
        },
      ],
    },
    {
      title: "5. Quyền sở hữu trí tuệ",
      blocks: [
        "Toàn bộ nội dung trên website (logo, thiết kế, hình ảnh, bài viết) thuộc quyền sở hữu của FTS. Mọi hành vi sao chép, sử dụng cho mục đích thương mại khi chưa được FTS đồng ý bằng văn bản đều bị nghiêm cấm.",
      ],
    },
    {
      title: "6. Luật áp dụng",
      blocks: [
        "Các điều kiện giao dịch này được điều chỉnh bởi pháp luật Việt Nam. Tranh chấp phát sinh được giải quyết theo Phương thức tiếp nhận và giải quyết phản ánh, khiếu nại của FTS và quy định của pháp luật. FTS có thể cập nhật điều kiện giao dịch; phiên bản mới có hiệu lực kể từ khi đăng trên website và không áp dụng cho đơn hàng đã xác nhận trước đó.",
      ],
    },
    OWNER_SECTION,
  ],
};

/* ------------------------------------------------------------------ */
/* 6a. Chính sách vận chuyển & giao nhận                               */
/* ------------------------------------------------------------------ */

export const shippingPolicy: Policy = {
  path: "/chinh-sach-van-chuyen",
  title: "Chính sách vận chuyển & Giao nhận",
  description:
    "Phạm vi, thời gian, phí giao hàng và quy định kiểm tra hàng khi nhận tại FROM THE STRESS.",
  h1: "CHÍNH SÁCH VẬN CHUYỂN & GIAO NHẬN",
  ogImage: "/images/og_vanChuyen.jpg",
  intro: [
    `${SELLER} giao hàng toàn quốc thông qua các đơn vị vận chuyển đối tác.`,
  ],
  sections: [
    {
      title: "1. Phạm vi giao hàng",
      blocks: [
        "Giao hàng đến tất cả tỉnh, thành phố trên lãnh thổ Việt Nam. Hiện FTS chưa hỗ trợ giao hàng quốc tế.",
      ],
    },
    {
      title: "2. Thời gian giao hàng",
      blocks: [
        {
          list: [
            "Đơn hàng được xác nhận và bàn giao cho đơn vị vận chuyển trong vòng 1–2 ngày làm việc;",
            "Nội thành TP. Hồ Chí Minh: 1–3 ngày làm việc kể từ khi bàn giao vận chuyển;",
            "Các tỉnh, thành khác: 3–7 ngày làm việc tuỳ khu vực;",
            "Sản phẩm Pre-order: giao theo thời gian dự kiến công bố tại trang sản phẩm, tính từ ngày FTS nhận đủ tiền cọc;",
            "Thời gian có thể kéo dài vào dịp lễ, Tết hoặc do thiên tai, dịch bệnh; FTS sẽ thông báo cho khách hàng khi có chậm trễ.",
          ],
        },
      ],
    },
    {
      title: "3. Phí giao hàng",
      blocks: [
        "Đồng giá 30.000₫/đơn; miễn phí cho đơn từ 500.000₫. Phí được hiển thị tại bước thanh toán trước khi đặt hàng (xem thêm Chính sách giá).",
      ],
    },
    {
      title: "4. Theo dõi đơn hàng",
      blocks: [
        "Sau khi đặt hàng, khách hàng nhận email xác nhận kèm mã đơn hàng. Khách hàng có thể theo dõi tình trạng đơn tại mục Đơn hàng (nếu đã đăng nhập) hoặc liên hệ hotline/Zalo để được cung cấp mã vận đơn.",
      ],
    },
    {
      title: "5. Kiểm tra hàng khi nhận",
      blocks: [
        {
          list: [
            "Khách hàng được kiểm tra ngoại quan kiện hàng và sản phẩm (số lượng, mẫu, size, màu) trước khi thanh toán và ký nhận;",
            "Nếu kiện hàng có dấu hiệu bị rách, móp, mất niêm phong hoặc giao sai, khách hàng có quyền từ chối nhận hàng và báo ngay cho FTS;",
            "Khuyến khích quay video khi mở hàng để làm căn cứ xử lý nhanh nếu có sai sót;",
            "Sai sót, hư hỏng phát hiện sau khi nhận hàng vui lòng báo cho FTS trong vòng 48 giờ kể từ khi nhận.",
          ],
        },
      ],
    },
    {
      title: "6. Giao hàng không thành công",
      blocks: [
        "Đơn vị vận chuyển sẽ liên hệ giao tối đa 03 lần. Nếu không liên lạc được hoặc khách hàng từ chối nhận hàng không có lý do chính đáng (sản phẩm đúng mô tả, không lỗi), đơn hàng sẽ được hoàn về FTS và FTS có thể từ chối các đơn COD tiếp theo từ cùng thông tin đặt hàng.",
      ],
    },
    {
      title: "7. Trách nhiệm đối với hàng hoá trong quá trình vận chuyển",
      blocks: [
        "FTS chịu trách nhiệm về hàng hoá cho đến khi khách hàng ký nhận. Hàng hoá bị mất, hư hỏng trong quá trình vận chuyển sẽ được FTS gửi bù hoặc hoàn tiền theo Chính sách đổi trả và hoàn tiền.",
      ],
    },
    OWNER_SECTION,
  ],
};

/* ------------------------------------------------------------------ */
/* 6b. Chính sách đổi trả & hoàn tiền                                  */
/* ------------------------------------------------------------------ */

export const returnPolicy: Policy = {
  path: "/chinh-sach-doi-tra",
  title: "Chính sách đổi trả và hoàn tiền",
  description:
    "Điều kiện, quy trình đổi trả và thời hạn hoàn tiền khi mua hàng tại FROM THE STRESS.",
  h1: "CHÍNH SÁCH ĐỔI TRẢ VÀ HOÀN TIỀN",
  ogImage: "/images/og_refund.jpg",
  intro: [
    `${SELLER} mong muốn mỗi sản phẩm đến tay bạn đều vừa ý. Nếu chưa, bạn có thể đổi hoặc trả hàng theo điều kiện dưới đây.`,
  ],
  sections: [
    {
      title: "1. Thời hạn đổi trả",
      blocks: [
        "Trong vòng 07 ngày kể từ ngày khách hàng nhận hàng (căn cứ theo ngày giao thành công của đơn vị vận chuyển).",
      ],
    },
    {
      title: "2. Điều kiện đổi trả",
      blocks: [
        {
          list: [
            "Sản phẩm còn nguyên tem, mác, chưa qua sử dụng, chưa giặt, không có mùi lạ, không bị bẩn hoặc hư hỏng do người dùng;",
            "Còn đầy đủ bao bì, phụ kiện, quà tặng kèm (nếu có);",
            "Có thông tin đơn hàng (mã đơn hoặc số điện thoại đặt hàng).",
          ],
        },
      ],
    },
    {
      title: "3. Các trường hợp được đổi trả và chi phí",
      blocks: [
        {
          list: [
            "Sản phẩm lỗi do sản xuất (lỗi đường may, in ấn, chất liệu), giao sai mẫu/size/màu, giao thiếu, hư hỏng do vận chuyển: FTS đổi sản phẩm mới hoặc hoàn tiền 100% (bao gồm phí vận chuyển), FTS chịu toàn bộ phí vận chuyển đổi trả;",
            "Đổi size/mẫu theo nhu cầu (sản phẩm không lỗi): hỗ trợ đổi 01 lần/đơn hàng, áp dụng cho sản phẩm cùng giá hoặc bù chênh lệch; khách hàng chịu phí vận chuyển hai chiều;",
            "Trả hàng không lỗi theo nhu cầu: hoàn tiền giá trị sản phẩm sau khi FTS nhận và kiểm tra hàng; khách hàng chịu phí vận chuyển hai chiều.",
          ],
        },
      ],
    },
    {
      title: "4. Trường hợp không áp dụng đổi trả",
      blocks: [
        {
          list: [
            "Quá thời hạn 07 ngày kể từ khi nhận hàng;",
            "Sản phẩm đã qua sử dụng, đã giặt, đã cắt mác hoặc bị hư hỏng do bảo quản, sử dụng không đúng hướng dẫn;",
            "Sản phẩm thuộc chương trình xả hàng/giảm giá có ghi rõ \"không đổi trả\" tại trang sản phẩm (trừ trường hợp lỗi sản xuất hoặc giao sai).",
          ],
        },
      ],
    },
    {
      title: "5. Quy trình đổi trả",
      blocks: [
        {
          list: [
            "Bước 1: Liên hệ FTS qua hotline/Zalo hoặc email, cung cấp mã đơn hàng, lý do đổi trả và hình ảnh/video sản phẩm;",
            "Bước 2: FTS xác nhận yêu cầu trong vòng 24 giờ làm việc và hướng dẫn gửi hàng;",
            `Bước 3: Khách hàng đóng gói và gửi sản phẩm về địa chỉ: ${RETURN_ADDRESS} (hoặc FTS gửi đơn vị vận chuyển đến lấy hàng đối với trường hợp lỗi do FTS);`,
            "Bước 4: FTS kiểm tra sản phẩm trong vòng 02 ngày làm việc kể từ khi nhận được và gửi sản phẩm đổi hoặc tiến hành hoàn tiền.",
          ],
        },
      ],
    },
    {
      title: "6. Chính sách hoàn tiền",
      blocks: [
        {
          list: [
            "Thời hạn: hoàn tiền trong vòng 05–07 ngày làm việc kể từ khi FTS xác nhận yêu cầu hoàn tiền hợp lệ;",
            "Hình thức: chuyển khoản vào tài khoản ngân hàng do khách hàng cung cấp (đúng tên người đặt hàng hoặc người được khách hàng uỷ quyền);",
            "Đơn hàng bị FTS huỷ (hết hàng, sai giá, không giao được Pre-order đúng hạn): hoàn 100% số tiền khách hàng đã thanh toán, kể cả tiền cọc;",
            "Khách hàng huỷ đơn Pre-order sau khi đã đặt cọc: hoàn 100% tiền cọc nếu huỷ trong vòng 24 giờ kể từ khi đặt cọc; sau thời gian này, tiền cọc được hoàn sau khi trừ chi phí thực tế phát sinh (nếu có) mà FTS đã thông báo trước tại trang sản phẩm.",
          ],
        },
      ],
    },
    {
      title: "7. Liên hệ đổi trả",
      blocks: [{ list: CONTACT_LIST }],
    },
    OWNER_SECTION,
  ],
};

/** Thứ tự hiển thị trong footer. */
export const POLICY_LINKS = [
  privacyPolicy,
  complaintPolicy,
  pricingPolicy,
  paymentPolicy,
  termsPolicy,
  shippingPolicy,
  returnPolicy,
];
