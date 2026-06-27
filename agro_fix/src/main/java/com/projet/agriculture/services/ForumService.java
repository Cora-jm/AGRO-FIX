package com.projet.agriculture.services;

import com.projet.agriculture.models.*;
import com.projet.agriculture.repositories.*;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import java.time.LocalDateTime;
import java.util.List;

@Service
@RequiredArgsConstructor
public class ForumService {

    private final PostRepository postRepository;
    private final CommentaireRepository commentaireRepository;
    private final UtilisateurRepository utilisateurRepository;

    public Post publierPost(Long utilisateurId, String titre, String contenu, String village, String categorie) {
        Utilisateur user = utilisateurRepository.findById(utilisateurId)
                .orElseThrow(() -> new RuntimeException("Utilisateur introuvable"));
        Post post = new Post();
        post.setUtilisateur(user);
        post.setTitre(titre);
        post.setContenu(contenu);
        post.setVillage(village);
        post.setCategorie(categorie.toUpperCase());
        post.setLikes(0);
        post.setDateCreation(LocalDateTime.now());
        return postRepository.save(post);
    }

    public List<Post> getTousLesPosts() {
        return postRepository.findAllByOrderByDateCreationDesc();
    }

    public List<Post> getPostsParVillage(String village) {
        return postRepository.findByVillageContainingIgnoreCaseOrderByDateCreationDesc(village);
    }

    public List<Post> getPostsParCategorie(String categorie) {
        return postRepository.findByCategorieOrderByDateCreationDesc(categorie.toUpperCase());
    }

    public Commentaire ajouterCommentaire(Long postId, Long utilisateurId, String contenu) {
        Post post = postRepository.findById(postId)
                .orElseThrow(() -> new RuntimeException("Post introuvable"));
        Utilisateur user = utilisateurRepository.findById(utilisateurId)
                .orElseThrow(() -> new RuntimeException("Utilisateur introuvable"));
        Commentaire commentaire = new Commentaire();
        commentaire.setPost(post);
        commentaire.setUtilisateur(user);
        commentaire.setContenu(contenu);
        commentaire.setDateCreation(LocalDateTime.now());
        return commentaireRepository.save(commentaire);
    }

    public List<Commentaire> getCommentairesPost(Long postId) {
        return commentaireRepository.findByPostIdOrderByDateCreationAsc(postId);
    }

    public Post likerPost(Long postId) {
        Post post = postRepository.findById(postId)
                .orElseThrow(() -> new RuntimeException("Post introuvable"));
        post.setLikes(post.getLikes() + 1);
        return postRepository.save(post);
    }
}
