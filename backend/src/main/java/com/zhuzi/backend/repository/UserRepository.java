package com.zhuzi.backend.repository;

import com.zhuzi.backend.model.User;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;

import java.util.Optional;

public interface UserRepository extends JpaRepository<User, Long> {
    Optional<User> findByUsernameAndDeletedFalse(String username);
    Optional<User> findByPhoneAndDeletedFalse(String phone);
    Optional<User> findByUsernameOrPhoneAndDeletedFalse(String username, String phone);
    Boolean existsByUsernameAndDeletedFalse(String username);
    Boolean existsByPhoneAndDeletedFalse(String phone);

    @Query("SELECT u FROM User u WHERE u.deleted = false AND (:username IS NULL OR u.username LIKE %:username% OR u.phone LIKE %:username%)")
    Page<User> searchUsers(String username, Pageable pageable);
}
