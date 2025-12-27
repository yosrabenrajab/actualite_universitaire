package com.example.back_actualite_new.repositories;

import com.example.back_actualite_new.entities.User;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface UserRepository extends JpaRepository<User, Long> {
    Optional<User> findByCin(String cin);
    Optional<User> findByEmail(String email);
    boolean existsByCin(String cin);
    boolean existsByEmail(String email);
    List<User> findByRole(String role);
}
