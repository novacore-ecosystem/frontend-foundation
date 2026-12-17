import type { errors as enErrors } from "../en/errors";

export const errors = {
    system: {
        error: "Đã xảy ra lỗi. Vui lòng thử lại.",
    },
    validation: {
        failed: "Xác thực thất bại",
        invalidInput: "Dữ liệu nhập không hợp lệ",
        requiredField: "Thiếu trường bắt buộc",
        invalidFormat: "Định dạng không hợp lệ",
        duplicateEntry: "Dữ liệu này đã tồn tại",
    },
    client: {
        badRequest: "Yêu cầu không hợp lệ",
        notFound: "Không tìm thấy tài nguyên",
        conflict: "Dữ liệu bị xung đột",
        tooManyRequests: "Quá nhiều yêu cầu — vui lòng thử lại sau",
    },
    auth: {
        invalidCredentials: "Thông tin đăng nhập không hợp lệ",
        tokenExpired: "Phiên đăng nhập của bạn đã hết hạn",
        invalidToken:
            "Phiên đăng nhập không còn hợp lệ. Vui lòng đăng nhập lại.",
        insufficientPermissions: "Bạn không có quyền thực hiện hành động này",
        unauthorized: "Bạn không có quyền thực hiện hành động này",
        forbidden: "Truy cập bị từ chối",
        accountLocked: "Tài khoản này đã bị khóa. Vui lòng liên hệ hỗ trợ.",
        accountDisabled: "Tài khoản này đã bị vô hiệu hóa.",
        sessionExpired: "Phiên đăng nhập đã hết hạn. Vui lòng đăng nhập lại.",
        emailNotVerified: "Vui lòng xác nhận email trước khi đăng nhập.",
        emailResendCooldown: "Vui lòng đợi trước khi yêu cầu gửi lại email.",
        verificationCodeLocked:
            "Quá nhiều lần thử không hợp lệ. Vui lòng thử lại sau.",
    },
    user: {
        notFound: "Không tìm thấy người dùng",
    },
    product: {
        notFound: "Không tìm thấy sản phẩm",
    },
    order: {
        notFound: "Không tìm thấy đơn hàng",
    },
    inventory: {
        insufficientStock: "Không đủ hàng tồn kho",
    },
    payment: {
        failed: "Thanh toán thất bại",
    },
    shipping: {
        notFound: "Không tìm thấy lô hàng",
    },
    generic: {
        fallback: "Đã xảy ra lỗi không mong muốn",
    },
} as const satisfies typeof enErrors;
