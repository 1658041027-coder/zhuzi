package com.zhuzi.backend.util;

/**
 * 功能：统一清洗用户输入，减少 XSS 注入和脏数据落库风险。
 * 参数：由各静态方法接收原始文本。
 * 返回：清洗后的安全字符串。
 */
public final class InputSanitizer {
    private InputSanitizer() {
    }

    /**
     * 功能：清洗普通文本文字，移除首尾空格、HTML 尖括号和控制字符。
     * 参数：value 原始文本。
     * 返回：String，清洗后的文本，若为空则返回空字符串。
     */
    public static String sanitizeText(String value) {
        if (value == null) {
            return "";
        }
        return value.trim()
                .replace("<", "")
                .replace(">", "")
                .replace("\"", "")
                .replace("'", "")
                .replaceAll("[\\p{Cntrl}&&[^\r\n\t]]", "");
    }

    /**
     * 功能：标准化用户名，保持后端统一大小写比较规则。
     * 参数：username 用户名。
     * 返回：String，标准化后的用户名。
     */
    public static String normalizeUsername(String username) {
        return sanitizeText(username).toLowerCase();
    }

    /**
     * 功能：标准化手机号，仅保留数字。
     * 参数：phone 手机号文本。
     * 返回：String，纯数字手机号。
     */
    public static String normalizePhone(String phone) {
        return sanitizeText(phone).replaceAll("\\D", "");
    }

    /**
     * 功能：标准化登录标识，可兼容用户名或手机号。
     * 参数：identifier 登录标识。
     * 返回：String，清洗后的标识。
     */
    public static String normalizeIdentifier(String identifier) {
        return sanitizeText(identifier);
    }
}
