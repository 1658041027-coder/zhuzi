package com.zhuzi.backend.service.impl;

import com.zhuzi.backend.common.BusinessException;
import com.zhuzi.backend.dto.user.JwtResponse;
import com.zhuzi.backend.dto.user.LoginRequest;
import com.zhuzi.backend.dto.user.RefreshTokenRequest;
import com.zhuzi.backend.dto.user.RegisterRequest;
import com.zhuzi.backend.dto.user.ResetPasswordRequest;
import com.zhuzi.backend.dto.user.SaveUserAddressRequest;
import com.zhuzi.backend.dto.user.UpdateUserRequest;
import com.zhuzi.backend.dto.user.UserAddressResponse;
import com.zhuzi.backend.dto.user.UserResponse;
import com.zhuzi.backend.entity.UserAddressEntity;
import com.zhuzi.backend.model.User;
import com.zhuzi.backend.repository.UserAddressRepository;
import com.zhuzi.backend.repository.UserRepository;
import com.zhuzi.backend.security.JwtUtils;
import com.zhuzi.backend.service.AuthCaptchaService;
import com.zhuzi.backend.service.UserService;
import com.zhuzi.backend.util.InputSanitizer;
import com.zhuzi.backend.util.PasswordPolicyUtils;
import net.coobird.thumbnailator.Thumbnails;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.http.HttpStatus;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.multipart.MultipartFile;

import javax.imageio.ImageIO;
import java.awt.image.BufferedImage;
import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.time.LocalDateTime;
import java.util.List;
import java.util.Locale;
import java.util.UUID;

/**
 * 功能：实现用户注册、登录、令牌刷新、资料维护和后台用户管理。
 * 参数：通过 Spring 注入仓储、加密器、JWT 工具和验证码服务。
 * 返回：各业务方法返回用户资料、令牌信息或执行结果。
 */
@Service
public class UserServiceImpl implements UserService {
    private static final Logger log = LoggerFactory.getLogger(UserServiceImpl.class);
    private static final int CAPTCHA_THRESHOLD = 3;
    private static final int LOCK_THRESHOLD = 5;
    private static final int LOCK_MINUTES = 15;
    private static final String PUBLIC_PREFIX = "/uploads/avatars/";

    private final UserAddressRepository userAddressRepository;
    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;
    private final JwtUtils jwtUtils;
    private final AuthCaptchaService authCaptchaService;
    private final Path storageRoot;

    public UserServiceImpl(UserAddressRepository userAddressRepository,
                           UserRepository userRepository,
                           PasswordEncoder passwordEncoder,
                           JwtUtils jwtUtils,
                           AuthCaptchaService authCaptchaService) {
        this.userAddressRepository = userAddressRepository;
        this.userRepository = userRepository;
        this.passwordEncoder = passwordEncoder;
        this.jwtUtils = jwtUtils;
        this.authCaptchaService = authCaptchaService;

        Path rootPath = Paths.get(System.getProperty("user.dir")).toAbsolutePath().normalize();
        Path backendUploadPath = rootPath.resolve("backend").resolve("upload-data");
        Path rootUploadPath = rootPath.resolve("upload-data");

        Path uploadPath;
        if (java.nio.file.Files.exists(backendUploadPath)) {
            uploadPath = backendUploadPath;
        } else {
            uploadPath = rootUploadPath;
        }
        this.storageRoot = uploadPath.resolve("avatars").toAbsolutePath().normalize();
    }

    /**
     * 功能：完成用户注册并直接签发登录态，实现注册成功后自动登录。
     * 参数：request 注册请求；avatar 可选头像文件。
     * 返回：JwtResponse，包含访问令牌、刷新令牌和用户信息。
     */
    @Override
    @Transactional
    public JwtResponse register(RegisterRequest request, MultipartFile avatar) {
        String username = InputSanitizer.normalizeUsername(request.getUsername());
        String phone = InputSanitizer.normalizePhone(request.getPhone());
        String nickname = InputSanitizer.sanitizeText(request.getNickname());

        validateRegisterRequest(username, phone, nickname, request.getPassword());

        User user = new User();
        user.setUsername(username);
        user.setPhone(phone);
        user.setNickname(nickname);
        user.setPassword(passwordEncoder.encode(request.getPassword()));
        user.setRole("ROLE_USER");
        user.setDeleted(false);
        user.setAgreementAcceptedAt(LocalDateTime.now());
        user.setPrivacyAcceptedAt(LocalDateTime.now());

        if (avatar != null && !avatar.isEmpty()) {
            user.setAvatarUrl(saveAvatar(avatar));
        }

        userRepository.save(user);
        return issueTokensForUser(user);
    }

    /**
     * 功能：处理用户名或手机号登录，并带上验证码、锁定和失败次数控制。
     * 参数：request 登录请求。
     * 返回：JwtResponse，包含新的登录态。
     */
    @Override
    @Transactional
    public JwtResponse login(LoginRequest request) {
        User user = findActiveUserByIdentifier(request.getIdentifier());
        ensureAccountAvailable(user);
        ensureCaptchaIfNeeded(user, request.getCaptchaId(), request.getCaptchaAnswer());

        if (!passwordEncoder.matches(String.valueOf(request.getPassword()), user.getPassword())) {
            recordFailedLogin(user);
            if (Boolean.TRUE.equals(user.getCaptchaRequired())) {
                throw new BusinessException("AUTH_CAPTCHA_REQUIRED", "登录失败次数过多，请先完成验证码后再试", HttpStatus.TOO_MANY_REQUESTS);
            }
            throw new BusinessException("AUTH_INVALID_CREDENTIALS", "用户名/手机号或密码错误", HttpStatus.UNAUTHORIZED);
        }

        clearLoginRiskState(user);
        user.setLastLoginAt(LocalDateTime.now());
        userRepository.save(user);
        return issueTokensForUser(user);
    }

    /**
     * 功能：基于刷新令牌为已登录用户续期访问令牌，并轮换刷新令牌。
     * 参数：request 刷新令牌请求。
     * 返回：JwtResponse，新的登录态。
     */
    @Override
    @Transactional
    public JwtResponse refreshToken(RefreshTokenRequest request) {
        String refreshToken = String.valueOf(request.getRefreshToken()).trim();
        if (!jwtUtils.validateJwtToken(refreshToken) || !jwtUtils.isRefreshToken(refreshToken)) {
            throw new BusinessException("AUTH_REFRESH_INVALID", "登录状态已失效，请重新登录", HttpStatus.UNAUTHORIZED);
        }

        User user = findActiveUserByPrincipal(jwtUtils.getUserNameFromJwtToken(refreshToken));
        if (user.getRefreshTokenHash() == null
                || user.getRefreshTokenExpiresAt() == null
                || user.getRefreshTokenExpiresAt().isBefore(LocalDateTime.now())
                || !passwordEncoder.matches(refreshToken, user.getRefreshTokenHash())) {
            throw new BusinessException("AUTH_REFRESH_INVALID", "登录状态已失效，请重新登录", HttpStatus.UNAUTHORIZED);
        }

        clearLoginRiskState(user);
        user.setLastLoginAt(LocalDateTime.now());
        userRepository.save(user);
        return issueTokensForUser(user);
    }

    /**
     * 功能：注销当前设备的刷新令牌，阻止后续自动登录续期。
     * 参数：request 刷新令牌请求。
     * 返回：无。
     */
    @Override
    @Transactional
    public void logout(RefreshTokenRequest request) {
        String refreshToken = String.valueOf(request.getRefreshToken()).trim();
        if (!jwtUtils.validateJwtToken(refreshToken) || !jwtUtils.isRefreshToken(refreshToken)) {
            return;
        }
        User user = findActiveUserByPrincipal(jwtUtils.getUserNameFromJwtToken(refreshToken));
        user.setRefreshTokenHash(null);
        user.setRefreshTokenExpiresAt(null);
        userRepository.save(user);
    }

    /**
     * 功能：根据认证主体查询当前登录用户资料。
     * 参数：principal 认证主体用户名。
     * 返回：UserResponse，用户资料。
     */
    @Override
    public UserResponse getUserProfileByPrincipal(String principal) {
        return new UserResponse(findActiveUserByPrincipal(principal));
    }

    /**
     * 功能：根据用户编号查询用户资料。
     * 参数：id 用户编号。
     * 返回：UserResponse，用户资料。
     */
    @Override
    public UserResponse getUserProfile(Long id) {
        User user = userRepository.findById(id)
                .filter(u -> !u.getDeleted())
                .orElseThrow(() -> new BusinessException("USER_NOT_FOUND", "用户不存在", HttpStatus.NOT_FOUND));
        return new UserResponse(user);
    }

    /**
     * 功能：更新当前用户的昵称或头像。
     * 参数：id 用户编号；request 更新请求；avatar 头像文件。
     * 返回：UserResponse，更新后的用户资料。
     */
    @Override
    @Transactional
    public UserResponse updateUserProfile(Long id, UpdateUserRequest request, MultipartFile avatar) {
        User user = userRepository.findById(id)
                .filter(u -> !u.getDeleted())
                .orElseThrow(() -> new BusinessException("USER_NOT_FOUND", "用户不存在", HttpStatus.NOT_FOUND));

        if (request.getNickname() != null && !request.getNickname().trim().isEmpty()) {
            user.setNickname(InputSanitizer.sanitizeText(request.getNickname()));
        }

        if (avatar != null && !avatar.isEmpty()) {
            user.setAvatarUrl(saveAvatar(avatar));
        }

        return new UserResponse(userRepository.save(user));
    }

    /**
     * 功能：读取指定用户的全部有效收货地址。
     * 参数：id 用户编号。
     * 返回：List<UserAddressResponse>，地址列表。
     */
    @Override
    public List<UserAddressResponse> listUserAddresses(Long id) {
        findActiveUserById(id);
        return userAddressRepository.findByUserIdAndDeletedFalseOrderByIsDefaultDescUpdatedAtDesc(id)
                .stream()
                .map(this::toUserAddressResponse)
                .toList();
    }

    /**
     * 功能：为指定用户新增一条收货地址，并按默认地址规则同步其他记录。
     * 参数：id 用户编号；request 地址保存请求。
     * 返回：UserAddressResponse，新增后的地址详情。
     */
    @Override
    @Transactional
    public UserAddressResponse createUserAddress(Long id, SaveUserAddressRequest request) {
        findActiveUserById(id);
        UserAddressEntity entity = new UserAddressEntity();
        entity.setUserId(id);
        applyAddressRequest(entity, request);
        if (Boolean.TRUE.equals(entity.getIsDefault()) || userAddressRepository.findByUserIdAndDeletedFalseOrderByIsDefaultDescUpdatedAtDesc(id).isEmpty()) {
            clearDefaultAddressFlag(id, null);
            entity.setIsDefault(true);
        }
        return toUserAddressResponse(userAddressRepository.save(entity));
    }

    /**
     * 功能：更新指定用户的一条收货地址，并按默认地址规则刷新其他记录。
     * 参数：id 用户编号；addressId 地址编号；request 地址保存请求。
     * 返回：UserAddressResponse，更新后的地址详情。
     */
    @Override
    @Transactional
    public UserAddressResponse updateUserAddress(Long id, Long addressId, SaveUserAddressRequest request) {
        findActiveUserById(id);
        UserAddressEntity entity = userAddressRepository.findByIdAndUserIdAndDeletedFalse(addressId, id)
                .orElseThrow(() -> new BusinessException("USER_ADDRESS_NOT_FOUND", "收货地址不存在", HttpStatus.NOT_FOUND));
        applyAddressRequest(entity, request);
        if (Boolean.TRUE.equals(entity.getIsDefault())) {
            clearDefaultAddressFlag(id, entity.getId());
        } else if (userAddressRepository.findFirstByUserIdAndDeletedFalseAndIsDefaultTrue(id).isEmpty()) {
            entity.setIsDefault(true);
        }
        return toUserAddressResponse(userAddressRepository.save(entity));
    }

    /**
     * 功能：删除指定用户的一条收货地址，并在必要时补选新的默认地址。
     * 参数：id 用户编号；addressId 地址编号。
     * 返回：void。
     */
    @Override
    @Transactional
    public void deleteUserAddress(Long id, Long addressId) {
        findActiveUserById(id);
        UserAddressEntity entity = userAddressRepository.findByIdAndUserIdAndDeletedFalse(addressId, id)
                .orElseThrow(() -> new BusinessException("USER_ADDRESS_NOT_FOUND", "收货地址不存在", HttpStatus.NOT_FOUND));
        boolean wasDefault = Boolean.TRUE.equals(entity.getIsDefault());
        entity.setDeleted(true);
        entity.setIsDefault(false);
        userAddressRepository.save(entity);

        if (wasDefault) {
            List<UserAddressEntity> rest = userAddressRepository.findByUserIdAndDeletedFalseOrderByIsDefaultDescUpdatedAtDesc(id);
            if (!rest.isEmpty()) {
                UserAddressEntity nextDefault = rest.get(0);
                nextDefault.setIsDefault(true);
                userAddressRepository.save(nextDefault);
            }
        }
    }

    /**
     * 功能：重置当前用户密码，并清空现有刷新令牌，避免旧设备继续续期。
     * 参数：id 用户编号；request 重置密码请求。
     * 返回：无。
     */
    @Override
    @Transactional
    public void resetPassword(Long id, ResetPasswordRequest request) {
        User user = userRepository.findById(id)
                .filter(u -> !u.getDeleted())
                .orElseThrow(() -> new BusinessException("USER_NOT_FOUND", "用户不存在", HttpStatus.NOT_FOUND));

        if (!passwordEncoder.matches(request.getOldPassword(), user.getPassword())) {
            throw new BusinessException("AUTH_OLD_PASSWORD_INVALID", "原密码错误", HttpStatus.BAD_REQUEST);
        }
        if (!PasswordPolicyUtils.isStrong(request.getNewPassword())) {
            throw new BusinessException("AUTH_WEAK_PASSWORD", PasswordPolicyUtils.getRuleMessage(), HttpStatus.BAD_REQUEST);
        }

        user.setPassword(passwordEncoder.encode(request.getNewPassword()));
        user.setPasswordUpdatedAt(LocalDateTime.now());
        user.setRefreshTokenHash(null);
        user.setRefreshTokenExpiresAt(null);
        userRepository.save(user);
    }

    /**
     * 功能：按用户名或手机号模糊查询后台用户列表。
     * 参数：username 查询关键字；pageable 分页参数。
     * 返回：Page<UserResponse>，分页结果。
     */
    @Override
    public Page<UserResponse> searchUsers(String username, Pageable pageable) {
        return userRepository.searchUsers(InputSanitizer.sanitizeText(username), pageable).map(UserResponse::new);
    }

    /**
     * 功能：后台管理员更新用户资料。
     * 参数：id 用户编号；request 更新请求；avatar 头像文件。
     * 返回：UserResponse，更新后的用户资料。
     */
    @Override
    @Transactional
    public UserResponse updateUserByAdmin(Long id, UpdateUserRequest request, MultipartFile avatar) {
        User user = userRepository.findById(id)
                .filter(u -> !u.getDeleted())
                .orElseThrow(() -> new BusinessException("USER_NOT_FOUND", "用户不存在", HttpStatus.NOT_FOUND));
        if (request.getNickname() != null && !request.getNickname().trim().isEmpty()) {
            user.setNickname(InputSanitizer.sanitizeText(request.getNickname()));
        }
        if (avatar != null && !avatar.isEmpty()) {
            user.setAvatarUrl(saveAvatar(avatar));
        }
        return new UserResponse(userRepository.save(user));
    }

    /**
     * 功能：逻辑删除单个用户。
     * 参数：id 用户编号。
     * 返回：无。
     */
    @Override
    @Transactional
    public void softDeleteUser(Long id) {
        User user = userRepository.findById(id)
                .filter(u -> !u.getDeleted())
                .orElseThrow(() -> new BusinessException("USER_NOT_FOUND", "用户不存在", HttpStatus.NOT_FOUND));
        user.setDeleted(true);
        user.setRefreshTokenHash(null);
        user.setRefreshTokenExpiresAt(null);
        userRepository.save(user);
    }

    /**
     * 功能：批量逻辑删除用户。
     * 参数：ids 用户编号列表。
     * 返回：无。
     */
    @Override
    @Transactional
    public void batchSoftDeleteUsers(List<Long> ids) {
        List<User> users = userRepository.findAllById(ids);
        users.forEach(user -> {
            user.setDeleted(true);
            user.setRefreshTokenHash(null);
            user.setRefreshTokenExpiresAt(null);
        });
        userRepository.saveAll(users);
    }

    /**
     * 功能：校验注册请求中的用户名、手机号、昵称和密码强度。
     * 参数：username 用户名；phone 手机号；nickname 昵称；password 明文密码。
     * 返回：无，校验失败抛业务异常。
     */
    private void validateRegisterRequest(String username, String phone, String nickname, String password) {
        if (username.isBlank()) {
            throw new BusinessException("AUTH_USERNAME_REQUIRED", "用户名不能为空", HttpStatus.BAD_REQUEST);
        }
        if (username.length() < 3 || username.length() > 20) {
            throw new BusinessException("AUTH_USERNAME_INVALID", "请输入 3-20 位用户名", HttpStatus.BAD_REQUEST);
        }
        if (!username.matches("^[\\p{L}\\p{N}_]+$")) {
            throw new BusinessException("AUTH_USERNAME_INVALID", "用户名只能包含中文、字母、数字和下划线", HttpStatus.BAD_REQUEST);
        }
        if (!phone.matches("^1\\d{10}$")) {
            throw new BusinessException("AUTH_PHONE_INVALID", "请输入正确的手机号", HttpStatus.BAD_REQUEST);
        }
        if (nickname.isEmpty()) {
            throw new BusinessException("AUTH_NICKNAME_REQUIRED", "昵称不能为空", HttpStatus.BAD_REQUEST);
        }
        if (userRepository.existsByUsernameAndDeletedFalse(username)) {
            throw new BusinessException("AUTH_USERNAME_EXISTS", "用户名已存在", HttpStatus.BAD_REQUEST);
        }
        if (userRepository.existsByPhoneAndDeletedFalse(phone)) {
            throw new BusinessException("AUTH_PHONE_EXISTS", "手机号已被注册", HttpStatus.BAD_REQUEST);
        }
        if (!PasswordPolicyUtils.isStrong(password)) {
            throw new BusinessException("AUTH_WEAK_PASSWORD", PasswordPolicyUtils.getRuleMessage(), HttpStatus.BAD_REQUEST);
        }
    }

    /**
     * 功能：在登录风控要求下校验验证码。
     * 参数：user 当前用户；captchaId 验证码编号；captchaAnswer 验证码答案。
     * 返回：无，校验失败抛业务异常。
     */
    private void ensureCaptchaIfNeeded(User user, String captchaId, String captchaAnswer) {
        if (!Boolean.TRUE.equals(user.getCaptchaRequired())) {
            return;
        }
        if (captchaId == null || captchaId.isBlank() || captchaAnswer == null || captchaAnswer.isBlank()) {
            throw new BusinessException("AUTH_CAPTCHA_REQUIRED", "登录失败次数过多，请先获取验证码", HttpStatus.TOO_MANY_REQUESTS);
        }
        authCaptchaService.verify(captchaId, captchaAnswer);
    }

    /**
     * 功能：检查账户是否已被锁定。
     * 参数：user 当前用户。
     * 返回：无，若锁定则抛业务异常。
     */
    private void ensureAccountAvailable(User user) {
        if (user.getLockedUntil() != null && user.getLockedUntil().isAfter(LocalDateTime.now())) {
            throw new BusinessException("AUTH_ACCOUNT_LOCKED",
                    "登录失败次数过多，账号已临时锁定，请稍后再试",
                    HttpStatus.LOCKED);
        }
    }

    /**
     * 功能：记录登录失败次数，并在阈值后触发验证码或账户锁定。
     * 参数：user 当前用户。
     * 返回：无。
     */
    private void recordFailedLogin(User user) {
        int attempts = user.getFailedLoginAttempts() == null ? 0 : user.getFailedLoginAttempts();
        attempts += 1;
        user.setFailedLoginAttempts(attempts);
        if (attempts >= CAPTCHA_THRESHOLD) {
            user.setCaptchaRequired(true);
        }
        if (attempts >= LOCK_THRESHOLD) {
            user.setLockedUntil(LocalDateTime.now().plusMinutes(LOCK_MINUTES));
        }
        userRepository.save(user);
    }

    /**
     * 功能：清理登录风险状态，恢复失败次数、验证码和锁定状态。
     * 参数：user 当前用户。
     * 返回：无。
     */
    private void clearLoginRiskState(User user) {
        user.setFailedLoginAttempts(0);
        user.setCaptchaRequired(false);
        user.setLockedUntil(null);
    }

    /**
     * 功能：根据用户编号查询有效用户。
     * 参数：id 用户编号。
     * 返回：User，有效用户实体。
     */
    private User findActiveUserById(Long id) {
        return userRepository.findById(id)
                .filter(user -> !user.getDeleted())
                .orElseThrow(() -> new BusinessException("USER_NOT_FOUND", "用户不存在", HttpStatus.NOT_FOUND));
    }

    /**
     * 功能：根据访问令牌主体查询有效用户。
     * 参数：principal 用户名主体。
     * 返回：User，有效用户实体。
     */
    private User findActiveUserByPrincipal(String principal) {
        return userRepository.findByUsernameAndDeletedFalse(InputSanitizer.normalizeUsername(principal))
                .orElseThrow(() -> new BusinessException("USER_NOT_FOUND", "用户不存在", HttpStatus.NOT_FOUND));
    }

    /**
     * 功能：根据用户名或手机号查询有效用户。
     * 参数：identifier 登录标识。
     * 返回：User，有效用户实体。
     */
    private User findActiveUserByIdentifier(String identifier) {
        String normalized = InputSanitizer.normalizeIdentifier(identifier);
        String phone = InputSanitizer.normalizePhone(normalized);
        String username = InputSanitizer.normalizeUsername(normalized);
        return userRepository.findByUsernameOrPhoneAndDeletedFalse(username, phone)
                .orElseThrow(() -> new BusinessException("AUTH_INVALID_CREDENTIALS", "用户名/手机号或密码错误", HttpStatus.UNAUTHORIZED));
    }

    /**
     * 功能：将地址保存请求映射到地址实体，并完成基础清洗。
     * 参数：entity 地址实体；request 地址请求。
     * 返回：void，仅更新实体字段。
     */
    private void applyAddressRequest(UserAddressEntity entity, SaveUserAddressRequest request) {
        String recipientName = InputSanitizer.sanitizeText(request.recipientName());
        String phone = InputSanitizer.normalizePhone(request.phone());
        String province = InputSanitizer.sanitizeText(request.province());
        String city = InputSanitizer.sanitizeText(request.city());
        String district = InputSanitizer.sanitizeText(request.district());
        String detailAddress = InputSanitizer.sanitizeText(request.detailAddress());
        if (recipientName.isBlank()) {
            throw new BusinessException("USER_ADDRESS_NAME_REQUIRED", "收货人姓名不能为空", HttpStatus.BAD_REQUEST);
        }
        if (!phone.matches("^1\\d{10}$")) {
            throw new BusinessException("USER_ADDRESS_PHONE_INVALID", "请输入正确的手机号", HttpStatus.BAD_REQUEST);
        }
        if (province.isBlank() || city.isBlank() || district.isBlank() || detailAddress.isBlank()) {
            throw new BusinessException("USER_ADDRESS_REQUIRED", "请完整填写收货地址", HttpStatus.BAD_REQUEST);
        }
        entity.setRecipientName(recipientName);
        entity.setPhone(phone);
        entity.setProvince(province);
        entity.setCity(city);
        entity.setDistrict(district);
        entity.setDetailAddress(detailAddress);
        entity.setIsDefault(Boolean.TRUE.equals(request.isDefault()));
        entity.setDeleted(false);
    }

    /**
     * 功能：清空指定用户其他地址的默认标记，确保默认地址唯一。
     * 参数：userId 用户编号；excludeId Long，可选排除的地址编号。
     * 返回：void。
     */
    private void clearDefaultAddressFlag(Long userId, Long excludeId) {
        List<UserAddressEntity> addresses = userAddressRepository.findByUserIdAndDeletedFalseOrderByIsDefaultDescUpdatedAtDesc(userId);
        for (UserAddressEntity address : addresses) {
            if (excludeId != null && excludeId.equals(address.getId())) {
                continue;
            }
            if (Boolean.TRUE.equals(address.getIsDefault())) {
                address.setIsDefault(false);
                userAddressRepository.save(address);
            }
        }
    }

    /**
     * 功能：将地址实体转换为前端响应对象。
     * 参数：entity 地址实体。
     * 返回：UserAddressResponse，地址响应。
     */
    private UserAddressResponse toUserAddressResponse(UserAddressEntity entity) {
        return new UserAddressResponse(
                entity.getId(),
                entity.getRecipientName(),
                entity.getPhone(),
                entity.getProvince(),
                entity.getCity(),
                entity.getDistrict(),
                entity.getDetailAddress(),
                entity.getIsDefault(),
                entity.getCreatedAt(),
                entity.getUpdatedAt()
        );
    }

    /**
     * 功能：为用户签发新的访问令牌和刷新令牌，并持久化刷新令牌摘要。
     * 参数：user 当前用户。
     * 返回：JwtResponse，登录态结果。
     */
    private JwtResponse issueTokensForUser(User user) {
        String accessToken = jwtUtils.generateAccessToken(user.getUsername(), user.getRole());
        String refreshToken = jwtUtils.generateRefreshToken(user.getUsername(), user.getRole());
        user.setRefreshTokenHash(passwordEncoder.encode(refreshToken));
        user.setRefreshTokenExpiresAt(LocalDateTime.now().plusSeconds(jwtUtils.getRefreshTokenExpiresInSeconds()));
        userRepository.save(user);
        return new JwtResponse(
                accessToken,
                refreshToken,
                jwtUtils.getAccessTokenExpiresInSeconds(),
                jwtUtils.getRefreshTokenExpiresInSeconds(),
                new UserResponse(user)
        );
    }

    /**
     * 功能：保存头像原图与缩略图，并返回前端可访问路径。
     * 参数：file 上传头像文件。
     * 返回：String，头像访问路径。
     */
    private String saveAvatar(MultipartFile file) {
        if (file == null || file.isEmpty()) {
            throw new BusinessException("AUTH_AVATAR_EMPTY", "请选择要上传的头像图片", HttpStatus.BAD_REQUEST);
        }
        if (file.getSize() > 2 * 1024 * 1024) {
            throw new BusinessException("AUTH_AVATAR_TOO_LARGE", "头像文件不能超过2MB", HttpStatus.BAD_REQUEST);
        }

        String contentType = String.valueOf(file.getContentType()).toLowerCase(Locale.ROOT);
        if (!contentType.equals("image/jpeg")
                && !contentType.equals("image/jpg")
                && !contentType.equals("image/png")
                && !contentType.equals("image/webp")) {
            throw new BusinessException("AUTH_AVATAR_TYPE_INVALID", "仅支持 JPG/PNG/WebP 格式", HttpStatus.BAD_REQUEST);
        }

        try {
            Files.createDirectories(storageRoot);

            String extension = ".png";
            if (contentType.equals("image/jpeg") || contentType.equals("image/jpg")) {
                extension = ".jpg";
            } else if (contentType.equals("image/webp")) {
                extension = ".webp";
            }

            String uuid = UUID.randomUUID().toString().replace("-", "");
            String fileName = uuid + extension;
            String thumbName = uuid + "_thumb" + extension;

            Path targetPath = storageRoot.resolve(fileName).normalize();
            Path thumbPath = storageRoot.resolve(thumbName).normalize();

            file.transferTo(targetPath.toFile());

            if (!contentType.equals("image/webp")) {
                BufferedImage originalImage = ImageIO.read(targetPath.toFile());
                if (originalImage == null) {
                    throw new BusinessException("AUTH_AVATAR_INVALID", "头像文件已损坏或无法识别", HttpStatus.BAD_REQUEST);
                }
                try {
                    Thumbnails.of(originalImage)
                            .size(150, 150)
                            .keepAspectRatio(true)
                            .toFile(thumbPath.toFile());
                } catch (IOException thumbnailException) {
                    log.warn("Avatar thumbnail generation failed, fallback to original file. targetPath={}, thumbPath={}, contentType={}",
                            targetPath, thumbPath, contentType, thumbnailException);
                }
            }

            return PUBLIC_PREFIX + fileName;
        } catch (BusinessException exception) {
            throw exception;
        } catch (IOException | IllegalStateException e) {
            log.error("Avatar upload failed. storageRoot={}, contentType={}, originalFilename={}, size={}",
                    storageRoot, file.getContentType(), file.getOriginalFilename(), file.getSize(), e);
            throw new BusinessException("AUTH_AVATAR_SAVE_FAILED", "头像上传失败，请稍后重试", HttpStatus.INTERNAL_SERVER_ERROR);
        }
    }
}
