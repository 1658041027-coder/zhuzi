package com.zhuzi.backend.service.impl;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.zhuzi.backend.entity.DesignRecordEntity;
import com.zhuzi.backend.repository.DesignRecordRepository;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.MockitoAnnotations;

import java.util.Optional;
import java.util.concurrent.CountDownLatch;
import java.util.concurrent.ExecutorService;
import java.util.concurrent.Executors;
import java.util.concurrent.atomic.AtomicInteger;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.mockito.Mockito.*;

class DesignRecordIncrementTest {

    @Mock
    private DesignRecordRepository designRecordRepository;

    @Mock
    private ObjectMapper objectMapper;

    @InjectMocks
    private DesignRecordServiceImpl designRecordService;

    @BeforeEach
    void setUp() {
        MockitoAnnotations.openMocks(this);
    }

    @Test
    void testIncrementPurchaseCount_Success() {
        String designId = "test-design-id";
        when(designRecordRepository.existsById(designId)).thenReturn(true);
        when(designRecordRepository.incrementPurchaseCount(designId)).thenReturn(1);

        designRecordService.incrementPurchaseCount(designId);

        verify(designRecordRepository, times(1)).existsById(designId);
        verify(designRecordRepository, times(1)).incrementPurchaseCount(designId);
    }

    @Test
    void testIncrementPurchaseCount_ConcurrencySim() throws InterruptedException {
        // 由于 Repository 层是 Mock 的，并发测试主要验证 Service 层逻辑触发次数
        // 实际的原子递增由数据库事务和 SQL (SET purchase_count = purchase_count + 1) 保证
        String designId = "concurrent-design-id";
        int threadCount = 1000;
        
        when(designRecordRepository.existsById(designId)).thenReturn(true);
        when(designRecordRepository.incrementPurchaseCount(designId)).thenReturn(1);

        ExecutorService executorService = Executors.newFixedThreadPool(10);
        CountDownLatch latch = new CountDownLatch(threadCount);
        AtomicInteger successCount = new AtomicInteger(0);

        for (int i = 0; i < threadCount; i++) {
            executorService.execute(() -> {
                try {
                    designRecordService.incrementPurchaseCount(designId);
                    successCount.incrementAndGet();
                } finally {
                    latch.countDown();
                }
            });
        }

        latch.await();
        executorService.shutdown();

        assertEquals(threadCount, successCount.get());
        verify(designRecordRepository, times(threadCount)).incrementPurchaseCount(designId);
    }
}
