package com.zhuzi.backend.util;

/**
 * 功能：统一定义密码强度校验规则，保证前后端口径一致。
 * 参数：由各静态方法接收密码字符串。
 * 返回：布尔值或中文提示信息。
 */
public final class PasswordPolicyUtils {
    private PasswordPolicyUtils() {
    }

    /**
     * 功能：检查密码是否满足强度要求。
     * 参数：password 明文密码。
     * 返回：boolean，满足返回 true。
     */
    public static boolean isStrong(String password) {
        if (password == null || password.length() < 8 || password.length() > 40) {
            return false;
        }
        boolean hasLetter = password.matches(".*[A-Za-z].*");
        boolean hasDigit = password.matches(".*\\d.*");
        boolean hasSpecial = password.matches(".*[^A-Za-z0-9].*");
        return hasLetter && hasDigit && hasSpecial;
    }

    /**
     * 功能：返回密码强度不通过时的统一提示文案。
     * 参数：无。
     * 返回：String，中文提示。
     */
    public static String getRuleMessage() {
        return "密码需为 8-40 位，且同时包含字母、数字和特殊字符";
    }
}
