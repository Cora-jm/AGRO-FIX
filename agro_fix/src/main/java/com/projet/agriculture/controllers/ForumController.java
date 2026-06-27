package com.projet.agriculture.controllers;

import com.projet.agriculture.models.*;
import com.projet.agriculture.services.ForumService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import java.util.List;

@RestController
@RequestMapping("/api/forum")
@RequiredArgsConstructor
public class ForumController {

    private final ForumService forumService;

    @PostMapping("/post")
    public ResponseEntity<Post> publierPost(
            @RequestParam Long utilisateurId, @RequestParam String titre,
            @RequestParam String contenu, @RequestParam String village,
            @RequestParam(defaultValue = "PARTAGE") String categorie) {
        return ResponseEntity.ok(forumService.publierPost(utilisateurId, titre, contenu, village, categorie));
    }

    @GetMapping("/posts")
    public ResponseEntity<List<Post>> getTousLesPosts() {
        return ResponseEntity.ok(forumService.getTousLesPosts());
    }

    @GetMapping("/posts/village/{village}")
    public ResponseEntity<List<Post>> getPostsParVillage(@PathVariable String village) {
        return ResponseEntity.ok(forumService.getPostsParVillage(village));
    }

    @GetMapping("/posts/categorie/{categorie}")
    public ResponseEntity<List<Post>> getPostsParCategorie(@PathVariable String categorie) {
        return ResponseEntity.ok(forumService.getPostsParCategorie(categorie));
    }

    @PostMapping("/post/{postId}/commentaire")
    public ResponseEntity<Commentaire> commenter(@PathVariable Long postId,
            @RequestParam Long utilisateurId, @RequestParam String contenu) {
        return ResponseEntity.ok(forumService.ajouterCommentaire(postId, utilisateurId, contenu));
    }

    @GetMapping("/post/{postId}/commentaires")
    public ResponseEntity<List<Commentaire>> getCommentaires(@PathVariable Long postId) {
        return ResponseEntity.ok(forumService.getCommentairesPost(postId));
    }

    @PutMapping("/post/{postId}/like")
    public ResponseEntity<Post> liker(@PathVariable Long postId) {
        return ResponseEntity.ok(forumService.likerPost(postId));
    }
}
