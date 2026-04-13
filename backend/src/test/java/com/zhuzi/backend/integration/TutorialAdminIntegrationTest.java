package com.zhuzi.backend.integration;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.zhuzi.backend.dto.AdminLoginRequest;
import com.zhuzi.backend.dto.TutorialImageItem;
import com.zhuzi.backend.dto.TutorialRequest;
import com.zhuzi.backend.repository.TutorialRepository;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.mock.web.MockMultipartFile;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.MvcResult;

import java.time.Duration;
import java.util.List;

import static org.junit.jupiter.api.Assertions.assertTimeoutPreemptively;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.delete;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.multipart;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.put;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

/**
 * 功能：验证教程管理接口的权限、CRUD、安全清洗和上传限制。
 * 参数：无。
 * 返回：无，通过集成测试覆盖教程管理主链路。
 */
@SpringBootTest
@AutoConfigureMockMvc
@ActiveProfiles("test")
class TutorialAdminIntegrationTest {

    @Autowired
    private MockMvc mockMvc;

    @Autowired
    private ObjectMapper objectMapper;

    @Autowired
    private TutorialRepository tutorialRepository;

    @BeforeEach
    void setup() {
        tutorialRepository.deleteAll();
    }

    /**
     * 功能：校验管理员可完成教程 CRUD，且正文会经过 XSS 清洗。
     * 参数：无。
     * 返回：void。
     */
    @Test
    void tutorialCrudShouldWorkAndSanitizeHtml() throws Exception {
        String token = loginAdmin();
        TutorialRequest request = new TutorialRequest(
                "教程一",
                "<p>安全正文</p><script>alert(1)</script><p><img src=\"/uploads/tutorials/demo.png\" onerror=\"alert(2)\" /></p>",
                "/uploads/tutorials/cover.png",
                "PUBLISHED",
                List.of(new TutorialImageItem(0, "demo.png", "/uploads/tutorials/demo.png", 1234L, "image/png"))
        );

        MvcResult createResult = mockMvc.perform(post("/api/admin/tutorials")
                        .header(HttpHeaders.AUTHORIZATION, bearer(token))
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(request)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.title").value("教程一"))
                .andExpect(jsonPath("$.status").value("PUBLISHED"))
                .andExpect(jsonPath("$.contentHtml").value(org.hamcrest.Matchers.not(org.hamcrest.Matchers.containsString("<script"))))
                .andExpect(jsonPath("$.contentHtml").value(org.hamcrest.Matchers.not(org.hamcrest.Matchers.containsString("onerror"))))
                .andReturn();

        Long tutorialId = objectMapper.readTree(createResult.getResponse().getContentAsString()).path("id").asLong();

        TutorialRequest updateRequest = new TutorialRequest(
                "教程一-更新",
                "<h2>更新后</h2><p>保留 <strong>格式</strong></p>",
                "/uploads/tutorials/cover-new.png",
                "DRAFT",
                List.of()
        );

        mockMvc.perform(put("/api/admin/tutorials/{id}", tutorialId)
                        .header(HttpHeaders.AUTHORIZATION, bearer(token))
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(updateRequest)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.title").value("教程一-更新"))
                .andExpect(jsonPath("$.status").value("DRAFT"));

        mockMvc.perform(get("/api/admin/tutorials/{id}", tutorialId)
                        .header(HttpHeaders.AUTHORIZATION, bearer(token)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.title").value("教程一-更新"));

        mockMvc.perform(delete("/api/admin/tutorials/{id}", tutorialId)
                        .header(HttpHeaders.AUTHORIZATION, bearer(token)))
                .andExpect(status().isNoContent());

        mockMvc.perform(get("/api/admin/tutorials")
                        .header(HttpHeaders.AUTHORIZATION, bearer(token)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$").isArray())
                .andExpect(jsonPath("$.length()").value(0));
    }

    /**
     * 功能：校验教程图片上传的格式、大小和权限限制。
     * 参数：无。
     * 返回：void。
     */
    @Test
    void tutorialImageUploadShouldValidateSecurityRules() throws Exception {
        String token = loginAdmin();
        MockMultipartFile invalidType = new MockMultipartFile("files", "bad.txt", MediaType.TEXT_PLAIN_VALUE, "bad".getBytes());
        mockMvc.perform(multipart("/api/admin/tutorials/upload-images")
                        .file(invalidType)
                        .header(HttpHeaders.AUTHORIZATION, bearer(token)))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.code").value("TUTORIAL_IMAGE_TYPE_INVALID"));

        MockMultipartFile tooLarge = new MockMultipartFile("files", "big.png", MediaType.IMAGE_PNG_VALUE, new byte[9 * 1024 * 1024]);
        mockMvc.perform(multipart("/api/admin/tutorials/upload-images")
                        .file(tooLarge)
                        .header(HttpHeaders.AUTHORIZATION, bearer(token)))
                .andExpect(status().isPayloadTooLarge())
                .andExpect(jsonPath("$.code").value("TUTORIAL_IMAGE_TOO_LARGE"));

        mockMvc.perform(get("/api/admin/tutorials"))
                .andExpect(status().isForbidden());
    }

    /**
     * 功能：校验教程列表接口在中等数量数据下可在可接受时间内返回。
     * 参数：无。
     * 返回：void。
     */
    @Test
    void tutorialListShouldReturnWithinReasonableTime() throws Exception {
        String token = loginAdmin();
        for (int index = 0; index < 30; index += 1) {
            TutorialRequest request = new TutorialRequest(
                    "教程-" + index,
                    "<p>正文 " + index + "</p>",
                    "",
                    "DRAFT",
                    List.of()
            );
            mockMvc.perform(post("/api/admin/tutorials")
                            .header(HttpHeaders.AUTHORIZATION, bearer(token))
                            .contentType(MediaType.APPLICATION_JSON)
                            .content(objectMapper.writeValueAsString(request)))
                    .andExpect(status().isOk());
        }

        assertTimeoutPreemptively(Duration.ofSeconds(2), () ->
                mockMvc.perform(get("/api/admin/tutorials")
                                .header(HttpHeaders.AUTHORIZATION, bearer(token)))
                        .andExpect(status().isOk())
                        .andExpect(jsonPath("$.length()").value(30))
        );
    }

    /**
     * 功能：使用默认管理员账号登录并获取 Bearer Token。
     * 参数：无。
     * 返回：String，管理员令牌。
     */
    private String loginAdmin() throws Exception {
        AdminLoginRequest request = new AdminLoginRequest("admin", "admin123");
        MvcResult result = mockMvc.perform(post("/api/admin/auth/login")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(request)))
                .andExpect(status().isOk())
                .andReturn();
        JsonNode body = objectMapper.readTree(result.getResponse().getContentAsString());
        return body.path("admin").path("token").asText();
    }

    /**
     * 功能：拼接 Bearer 鉴权头文本。
     * 参数：token String，原始令牌。
     * 返回：String，请求头中的 Bearer 值。
     */
    private String bearer(String token) {
        return "Bearer " + token;
    }
}
