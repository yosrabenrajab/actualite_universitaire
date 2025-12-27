package com.example.back_actualite_new.repositories;

import com.example.back_actualite_new.entities.News;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface NewsRepository extends JpaRepository<News, Long> {
    Page<News> findByIsActiveTrue(Pageable pageable);
    Page<News> findByCategoryIdAndIsActiveTrue(Long categoryId, Pageable pageable);
    Page<News> findByPublisherIdAndIsActiveTrue(Long publisherId, Pageable pageable);
    List<News> findByIsPinnedTrueAndIsActiveTrue();
    
    @Query("SELECT n FROM News n WHERE n.isActive = true ORDER BY n.viewsCount DESC")
    Page<News> findMostViewedNews(Pageable pageable);
}
