package com.example.back_actualite_new.repositories;

import com.example.back_actualite_new.entities.Favorite;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.Optional;

@Repository
public interface FavoriteRepository extends JpaRepository<Favorite, Long> {
    Optional<Favorite> findByUserIdAndNewsId(Long userId, Long newsId);
    Page<Favorite> findByUserId(Long userId, Pageable pageable);
    boolean existsByUserIdAndNewsId(Long userId, Long newsId);
}
