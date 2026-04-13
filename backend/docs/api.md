# 用户管理 API 文档

## 1. 用户注册
**POST /api/auth/register**

请求体 (Multipart Form-Data):
- `request`: JSON字符串，包含用户信息
  ```json
  {
    "username": "testuser",
    "password": "Password123!",
    "nickname": "Test User"
  }
  ```
- `avatar`: (可选) 用户头像文件 (JPG/PNG/WebP, 最大2MB)

响应 (200 OK):
```json
{
  "id": 1,
  "username": "testuser",
  "nickname": "Test User",
  "avatarUrl": "/uploads/avatars/xxxx.png",
  "role": "ROLE_USER",
  "createdAt": "2023-10-27T10:00:00",
  "updatedAt": "2023-10-27T10:00:00"
}
```

## 2. 用户登录
**POST /api/auth/login**

请求体 (JSON):
```json
{
  "username": "testuser",
  "password": "Password123!"
}
```

响应 (200 OK):
```json
{
  "token": "eyJhbGciOiJIUzUxMiJ9...",
  "user": {
    "id": 1,
    "username": "testuser",
    "nickname": "Test User",
    "avatarUrl": "/uploads/avatars/xxxx.png",
    "role": "ROLE_USER"
  }
}
```

## 3. 获取个人信息
**GET /api/user/profile**

请求头: `Authorization: Bearer {token}`

响应 (200 OK):
```json
{
  "id": 1,
  "username": "testuser",
  "nickname": "Test User",
  "avatarUrl": "/uploads/avatars/xxxx.png",
  "role": "ROLE_USER"
}
```

## 4. 更新个人信息
**PUT /api/user/profile**

请求头: `Authorization: Bearer {token}`
请求体 (Multipart Form-Data):
- `request`: (可选) JSON字符串
  ```json
  {
    "nickname": "New Nickname"
  }
  ```
- `avatar`: (可选) 头像文件 (JPG/PNG/WebP)

响应 (200 OK): 包含更新后的用户信息。

## 5. 修改密码
**POST /api/user/reset-password**

请求头: `Authorization: Bearer {token}`
请求体 (JSON):
```json
{
  "oldPassword": "Password123!",
  "newPassword": "NewPassword456!"
}
```
响应 (200 OK): 无内容。

## 6. 管理员接口 (需要 ROLE_ADMIN)

### 获取用户列表 (分页、搜索)
**GET /api/admin/users?page=0&size=10&username=test**

### 更新用户信息 (管理员权限)
**PUT /api/admin/users/{id}**

请求体 (Multipart Form-Data):
- `request`: JSON字符串
- `avatar`: 头像文件

### 删除用户 (软删除)
**DELETE /api/admin/users/{id}**

### 批量删除用户 (软删除)
**POST /api/admin/users/batch-delete**
请求体 (JSON):
```json
[1, 2, 3]
```

### 客服管理

#### 获取客服列表
**GET /api/admin/customer-services**

响应 (200 OK):
```json
[
  {
    "id": 1,
    "name": "客服小珠",
    "qrCodeUrl": "/uploads/beads/qr-code.png",
    "createdAt": "2026-04-10T12:00:00Z",
    "updatedAt": "2026-04-10T12:00:00Z"
  }
]
```

#### 新增客服
**POST /api/admin/customer-services**

请求体 (JSON):
```json
{
  "name": "客服小珠",
  "qrCodeUrl": "/uploads/beads/qr-code.png"
}
```

#### 更新客服
**PUT /api/admin/customer-services/{id}**

请求体 (JSON):
```json
{
  "name": "客服小珠",
  "qrCodeUrl": "/uploads/beads/qr-code-new.png"
}
```

#### 删除客服
**DELETE /api/admin/customer-services/{id}**

#### 上传客服二维码
**POST /api/admin/customer-services/upload**

请求体 (Multipart Form-Data):
- `file`: 二维码图片文件

响应 (200 OK):
```json
{
  "imageUrl": "/uploads/beads/xxxx.png"
}
```

## 7. 设计记录 API

### 获取设计记录列表
**GET /api/designs**

响应 (200 OK):
```json
[
  {
    "id": "uuid-string",
    "userId": 1,
    "route": "/",
    "routeLabel": "工坊",
    "designName": "我的设计 2026.04.13",
    "beadCount": 108,
    "beadNames": ["白水晶", "南红"],
    "beadNameSummary": "白水晶 x50, 南红 x58",
    "coverImage": "base64...",
    "isPublic": true,
    "purchaseCount": 5,
    "updatedAt": "2026-04-13T12:00:00Z",
    "beads": []
  }
]
```

### 保存设计记录
**POST /api/designs**

请求体 (JSON):
```json
{
  "userId": 1,
  "route": "/",
  "designName": "我的新设计",
  "beads": [...]
}
```

### 增加购买计数 (原子递增)
**POST /api/designs/{id}/purchase**

说明: 内部通过 `UPDATE design_record SET purchase_count = purchase_count + 1 WHERE id = ?` 实现原子递增。

响应 (200 OK): 无内容。

## 错误码说明
- `400 Bad Request`: 请求参数校验失败（如密码格式错误、用户名为空等）。
- `401 Unauthorized`: 未登录或Token无效。
- `403 Forbidden`: 用户名或密码错误。
- `404 Not Found`: 资源不存在。
- `500 Internal Server Error`: 业务异常（如：用户名已存在、原密码错误等），具体错误信息见响应体的 `message` 字段。
