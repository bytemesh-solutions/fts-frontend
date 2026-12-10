import { ZALO_PHONE } from "./shopConfig";

/**
 * Thông tin pháp lý của chủ website — dùng chung cho các trang chính sách,
 * footer và hướng dẫn chuyển khoản. Điền theo đúng Giấy chứng nhận đăng ký
 * kinh doanh (phải khớp với hồ sơ thông báo trên online.gov.vn).
 *
 * Trường nào còn để trống sẽ hiển thị "[Cần cập nhật: ...]" trên website.
 */
export const BUSINESS = {
  brand: "FROM THE STRESS",
  /** Tên công ty / hộ kinh doanh đúng như trên giấy ĐKKD. */
  legalName: "CÔNG TY TNHH CÔNG NGHỆ VÀ GIẢI PHÁP BYTE MESH",
  /** Mã số thuế / mã số doanh nghiệp / mã số hộ kinh doanh. */
  taxCode: "0319806919",
  /** Ngày cấp giấy ĐKKD, ví dụ "01/01/2026". */
  registrationDate: "21/11/2026",
  /** Nơi cấp, ví dụ "Phòng Tài chính - Kế hoạch, Sở Tài chính TP. Hồ Chí Minh". */
  registrationIssuer: "Phòng Đăng ký kinh doanh – Sở Tài chính TP. Hồ Chí Minh",
  /** Địa chỉ trụ sở / địa điểm kinh doanh đầy đủ. */
  address:
    "Tầng trệt, số 55 Hiệp Nhất, Phường Tân Sơn Nhất, Thành phố Hồ Chí Minh, Việt Nam",
  /** Địa chỉ nhận hàng đổi trả (để trống nếu trùng địa chỉ trụ sở). */
  returnAddress: "",
  representative: "Đặng Hoàng Đại Nghĩa",
  representativeTitle: "Giám đốc",
  phone: "085 378 3578",
  email: "fromthestress@gmail.com",
  zaloPhone: ZALO_PHONE,
  workingHours: "8:00 – 21:00, từ Thứ Hai đến Chủ Nhật",
  website: "fromthestress.vn",
  bank: {
    bankName: "Techcombank – Ngân hàng TMCP Kỹ Thương Việt Nam",
    accountNumber: "571868",
    accountHolder: "CÔNG TY TNHH CÔNG NGHỆ VÀ GIẢI PHÁP BYTE MESH",
  },
} as const;

/** Trả về giá trị, hoặc nhãn nhắc cập nhật nếu còn trống. */
export function info(value: string, label: string): string {
  return value.trim() ? value : `[Cần cập nhật: ${label}]`;
}

export const LEGAL_NAME = info(BUSINESS.legalName, "tên công ty/hộ kinh doanh");
export const TAX_CODE = info(BUSINESS.taxCode, "mã số thuế");
export const ADDRESS = info(BUSINESS.address, "địa chỉ trụ sở");
export const RETURN_ADDRESS = BUSINESS.returnAddress.trim()
  ? BUSINESS.returnAddress
  : ADDRESS;
export const BANK_NAME = info(BUSINESS.bank.bankName, "tên ngân hàng");
export const BANK_ACCOUNT = info(BUSINESS.bank.accountNumber, "số tài khoản");
export const BANK_HOLDER = info(BUSINESS.bank.accountHolder, "chủ tài khoản");
