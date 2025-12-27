package com.example.back_actualite_new.controllers;

import com.example.back_actualite_new.dto.CreateNewsRequestDTO;
import com.example.back_actualite_new.dto.NewsDTO;
import com.example.back_actualite_new.services.NewsService;
import jakarta.servlet.http.HttpServletRequest;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/news")
@CrossOrigin(origins = "*", maxAge = 3600)
public class NewsController {
    
    @Autowired
    private NewsService newsService;
    
    @GetMapping
    public ResponseEntity<?> getAllNews(
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size) {
        try {
            Pageable pageable = PageRequest.of(page, size);
            Page<NewsDTO> news = newsService.getAllNews(pageable);
            return ResponseEntity.ok(news);
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body("Error: " + e.getMessage());
        }
    }
    
    @GetMapping("/pinned")
    public ResponseEntity<?> getPinnedNews() {
        try {
            List<NewsDTO> pinnedNews = newsService.getPinnedNews();
            return ResponseEntity.ok(pinnedNews);
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body("Error: " + e.getMessage());
        }
    }
    
    @GetMapping("/most-viewed")
    public ResponseEntity<?> getMostViewedNews(
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size) {
        try {
            Pageable pageable = PageRequest.of(page, size);
            Page<NewsDTO> news = newsService.getMostViewedNews(pageable);
            return ResponseEntity.ok(news);
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body("Error: " + e.getMessage());
        }
    }
    
    @GetMapping("/category/{categoryId}")
    public ResponseEntity<?> getNewsByCategory(
            @PathVariable Long categoryId,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size) {
        try {
            Pageable pageable = PageRequest.of(page, size);
            Page<NewsDTO> news = newsService.getNewsByCategory(categoryId, pageable);
            return ResponseEntity.ok(news);
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body("Error: " + e.getMessage());
        }
    }
    
    @GetMapping("/publisher/{publisherId}")
    public ResponseEntity<?> getNewsByPublisher(
            @PathVariable Long publisherId,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size) {
        try {
            Pageable pageable = PageRequest.of(page, size);
            Page<NewsDTO> news = newsService.getNewsByPublisher(publisherId, pageable);
            return ResponseEntity.ok(news);
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body("Error: " + e.getMessage());
        }
    }
    
    @GetMapping("/{id}")
    public ResponseEntity<?> getNewsById(@PathVariable Long id) {
        try {
            NewsDTO news = newsService.getNewsById(id);
            return ResponseEntity.ok(news);
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND).body("Error: " + e.getMessage());
        }
    }
    
    @PostMapping
    public ResponseEntity<?> createNews(@RequestBody CreateNewsRequestDTO createNewsRequest, HttpServletRequest request) {
        try {
            Long publisherId = (Long) request.getAttribute("userId");
            if (publisherId == null) {
                return ResponseEntity.status(HttpStatus.UNAUTHORIZED).body("Unauthorized");
            }
            
            NewsDTO news = newsService.createNews(publisherId, createNewsRequest);
            return ResponseEntity.status(HttpStatus.CREATED).body(news);
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.BAD_REQUEST).body("Error: " + e.getMessage());
        }
    }
    
    @PutMapping("/{id}")
    public ResponseEntity<?> updateNews(
            @PathVariable Long id,
            @RequestBody CreateNewsRequestDTO updateNewsRequest,
            HttpServletRequest request) {
        try {
            Long publisherId = (Long) request.getAttribute("userId");
            if (publisherId == null) {
                return ResponseEntity.status(HttpStatus.UNAUTHORIZED).body("Unauthorized");
            }
            
            NewsDTO news = newsService.updateNews(id, publisherId, updateNewsRequest);
            return ResponseEntity.ok(news);
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.BAD_REQUEST).body("Error: " + e.getMessage());
        }
    }
    
    @DeleteMapping("/{id}")
    public ResponseEntity<?> deleteNews(@PathVariable Long id, HttpServletRequest request) {
        try {
            Long publisherId = (Long) request.getAttribute("userId");
            if (publisherId == null) {
                return ResponseEntity.status(HttpStatus.UNAUTHORIZED).body("Unauthorized");
            }
            
            newsService.deleteNews(id, publisherId);
            return ResponseEntity.ok("News deleted successfully");
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.BAD_REQUEST).body("Error: " + e.getMessage());
        }
    }
    
    @PostMapping("/{id}/like")
    public ResponseEntity<?> likeNews(@PathVariable Long id) {
        try {
            newsService.incrementLikes(id);
            return ResponseEntity.ok("News liked successfully");
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.BAD_REQUEST).body("Error: " + e.getMessage());
        }
    }
    
    @DeleteMapping("/{id}/like")
    public ResponseEntity<?> unlikeNews(@PathVariable Long id) {
        try {
            newsService.decrementLikes(id);
            return ResponseEntity.ok("News unliked successfully");
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.BAD_REQUEST).body("Error: " + e.getMessage());
        }
    }
}
