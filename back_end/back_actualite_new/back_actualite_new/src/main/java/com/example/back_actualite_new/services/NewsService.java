package com.example.back_actualite_new.services;

import com.example.back_actualite_new.dto.CreateNewsRequestDTO;
import com.example.back_actualite_new.dto.NewsDTO;
import com.example.back_actualite_new.entities.Category;
import com.example.back_actualite_new.entities.News;
import com.example.back_actualite_new.entities.User;
import com.example.back_actualite_new.repositories.CategoryRepository;
import com.example.back_actualite_new.repositories.NewsRepository;
import com.example.back_actualite_new.repositories.UserRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.stream.Collectors;

@Service
public class NewsService {
    
    @Autowired
    private NewsRepository newsRepository;
    
    @Autowired
    private UserRepository userRepository;
    
    @Autowired
    private CategoryRepository categoryRepository;
    
    @Autowired
    private NotificationService notificationService;
    
    public Page<NewsDTO> getAllNews(Pageable pageable) {
        return newsRepository.findByIsActiveTrue(pageable)
                .map(this::convertToDTO);
    }
    
    public Page<NewsDTO> getNewsByCategory(Long categoryId, Pageable pageable) {
        return newsRepository.findByCategoryIdAndIsActiveTrue(categoryId, pageable)
                .map(this::convertToDTO);
    }
    
    public Page<NewsDTO> getNewsByPublisher(Long publisherId, Pageable pageable) {
        return newsRepository.findByPublisherIdAndIsActiveTrue(publisherId, pageable)
                .map(this::convertToDTO);
    }
    
    public List<NewsDTO> getPinnedNews() {
        return newsRepository.findByIsPinnedTrueAndIsActiveTrue()
                .stream()
                .map(this::convertToDTO)
                .collect(Collectors.toList());
    }
    
    public Page<NewsDTO> getMostViewedNews(Pageable pageable) {
        return newsRepository.findMostViewedNews(pageable)
                .map(this::convertToDTO);
    }
    
    public NewsDTO getNewsById(Long id) {
        News news = newsRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("News not found"));
        
        // Incrémenter le nombre de vues
        news.setViewsCount(news.getViewsCount() + 1);
        newsRepository.save(news);
        
        return convertToDTO(news);
    }
    
    public NewsDTO createNews(Long publisherId, CreateNewsRequestDTO createNewsRequest) {
        User publisher = userRepository.findById(publisherId)
                .orElseThrow(() -> new RuntimeException("Publisher not found"));
        
        Category category = categoryRepository.findById(createNewsRequest.getCategoryId())
                .orElseThrow(() -> new RuntimeException("Category not found"));
        
        News news = News.builder()
                .titre(createNewsRequest.getTitre())
                .description(createNewsRequest.getDescription())
                .category(category)
                .publisher(publisher)
                .isPinned(createNewsRequest.getIsPinned() != null ? createNewsRequest.getIsPinned() : false)
                .fileUrl(createNewsRequest.getFileUrl())
                .isActive(true)
                .viewsCount(0)
                .likesCount(0)
                .build();
        
        News savedNews = newsRepository.save(news);
        
        // Créer des notifications pour tous les viewers
        try {
            List<User> viewers = userRepository.findByRole("VIEWER");
            for (User viewer : viewers) {
                notificationService.createNotification(
                    viewer.getId(),
                    savedNews.getId(),
                    "Nouvelle actualité: " + savedNews.getTitre(),
                    "Une nouvelle actualité a été publiée: " + savedNews.getDescription()
                );
            }
        } catch (Exception e) {
            System.err.println("Erreur lors de la création des notifications: " + e.getMessage());
            // Ne pas bloquer la création de l'actualité si les notifications échouent
        }
        
        return convertToDTO(savedNews);
    }
    
    public NewsDTO updateNews(Long newsId, Long publisherId, CreateNewsRequestDTO updateNewsRequest) {
        News news = newsRepository.findById(newsId)
                .orElseThrow(() -> new RuntimeException("News not found"));
        
        // Vérifier que l'utilisateur est le publisher
        if (!news.getPublisher().getId().equals(publisherId)) {
            throw new RuntimeException("Unauthorized to update this news");
        }
        
        news.setTitre(updateNewsRequest.getTitre());
        news.setDescription(updateNewsRequest.getDescription());
        news.setIsPinned(updateNewsRequest.getIsPinned() != null ? updateNewsRequest.getIsPinned() : news.getIsPinned());
        news.setFileUrl(updateNewsRequest.getFileUrl());
        
        if (updateNewsRequest.getCategoryId() != null) {
            Category category = categoryRepository.findById(updateNewsRequest.getCategoryId())
                    .orElseThrow(() -> new RuntimeException("Category not found"));
            news.setCategory(category);
        }
        
        News updatedNews = newsRepository.save(news);
        return convertToDTO(updatedNews);
    }
    
    public void deleteNews(Long newsId, Long publisherId) {
        News news = newsRepository.findById(newsId)
                .orElseThrow(() -> new RuntimeException("News not found"));
        
        // Vérifier que l'utilisateur est le publisher
        if (!news.getPublisher().getId().equals(publisherId)) {
            throw new RuntimeException("Unauthorized to delete this news");
        }
        
        news.setIsActive(false);
        newsRepository.save(news);
    }
    
    public void incrementLikes(Long newsId) {
        News news = newsRepository.findById(newsId)
                .orElseThrow(() -> new RuntimeException("News not found"));
        news.setLikesCount(news.getLikesCount() + 1);
        newsRepository.save(news);
    }
    
    public void decrementLikes(Long newsId) {
        News news = newsRepository.findById(newsId)
                .orElseThrow(() -> new RuntimeException("News not found"));
        if (news.getLikesCount() > 0) {
            news.setLikesCount(news.getLikesCount() - 1);
            newsRepository.save(news);
        }
    }
    
    private NewsDTO convertToDTO(News news) {
        return NewsDTO.builder()
                .id(news.getId())
                .titre(news.getTitre())
                .description(news.getDescription())
                .categoryId(news.getCategory().getId())
                .categoryName(news.getCategory().getName())
                .publisherId(news.getPublisher().getId())
                .publisherName(news.getPublisher().getFirstName() + " " + news.getPublisher().getLastName())
                .createdAt(news.getCreatedAt())
                .updatedAt(news.getUpdatedAt())
                .isPinned(news.getIsPinned())
                .viewsCount(news.getViewsCount())
                .likesCount(news.getLikesCount())
                .fileUrl(news.getFileUrl())
                .isActive(news.getIsActive())
                .build();
    }
}
