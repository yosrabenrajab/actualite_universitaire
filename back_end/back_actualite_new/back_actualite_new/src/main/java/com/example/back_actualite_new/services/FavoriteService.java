package com.example.back_actualite_new.services;

import com.example.back_actualite_new.dto.FavoriteDTO;
import com.example.back_actualite_new.entities.Favorite;
import com.example.back_actualite_new.entities.News;
import com.example.back_actualite_new.entities.User;
import com.example.back_actualite_new.repositories.FavoriteRepository;
import com.example.back_actualite_new.repositories.NewsRepository;
import com.example.back_actualite_new.repositories.UserRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;

import java.util.Optional;

@Service
public class FavoriteService {
    
    @Autowired
    private FavoriteRepository favoriteRepository;
    
    @Autowired
    private UserRepository userRepository;
    
    @Autowired
    private NewsRepository newsRepository;
    
    public Page<FavoriteDTO> getUserFavorites(Long userId, Pageable pageable) {
        return favoriteRepository.findByUserId(userId, pageable)
                .map(this::convertToDTO);
    }
    
    public FavoriteDTO addFavorite(Long userId, Long newsId) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new RuntimeException("User not found"));
        
        News news = newsRepository.findById(newsId)
                .orElseThrow(() -> new RuntimeException("News not found"));
        
        // Vérifier si le favori existe déjà
        Optional<Favorite> existingFavorite = favoriteRepository.findByUserIdAndNewsId(userId, newsId);
        if (existingFavorite.isPresent()) {
            throw new RuntimeException("News is already in favorites");
        }
        
        Favorite favorite = Favorite.builder()
                .user(user)
                .news(news)
                .build();
        
        Favorite savedFavorite = favoriteRepository.save(favorite);
        return convertToDTO(savedFavorite);
    }
    
    public void removeFavorite(Long userId, Long newsId) {
        Favorite favorite = favoriteRepository.findByUserIdAndNewsId(userId, newsId)
                .orElseThrow(() -> new RuntimeException("Favorite not found"));
        favoriteRepository.delete(favorite);
    }
    
    public boolean isFavorite(Long userId, Long newsId) {
        return favoriteRepository.existsByUserIdAndNewsId(userId, newsId);
    }
    
    private FavoriteDTO convertToDTO(Favorite favorite) {
        return FavoriteDTO.builder()
                .id(favorite.getId())
                .userId(favorite.getUser().getId())
                .newsId(favorite.getNews().getId())
                .newsTitle(favorite.getNews().getTitre())
                .createdAt(favorite.getCreatedAt())
                .build();
    }
}
