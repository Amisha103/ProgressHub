
package com.progresshub.category;

import com.progresshub.category.dto.CreateCategoryRequest;
import com.progresshub.user.User;
import com.progresshub.user.UserRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.Locale;
import java.util.Set;
import java.util.UUID;
import java.util.stream.Collectors;

@Service
public class CategoryService {

    private static final List<String> DEFAULT_CATEGORIES = List.of(
            "Fitness",
            "Education",
            "Self-Care",
            "Productivity",
            "Health",
            "Finance",
            "Others"
    );

    private final CategoryRepository categoryRepository;
    private final UserRepository userRepository;

    public CategoryService(
            CategoryRepository categoryRepository,
            UserRepository userRepository
    ) {
        this.categoryRepository = categoryRepository;
        this.userRepository = userRepository;
    }

    public Category createCategory(
            String userEmail,
            CreateCategoryRequest request
    ) {
        User user = userRepository.findByEmail(userEmail)
                .orElseThrow(() ->
                        new RuntimeException("User not found")
                );

        Category category = new Category();
        category.setName(request.getName());
        category.setUser(user);

        return categoryRepository.save(category);
    }

    @Transactional
    public List<Category> getCategories(String userEmail) {
        User user = userRepository.findByEmail(userEmail)
                .orElseThrow(() ->
                        new RuntimeException("User not found")
                );

        List<Category> existingCategories =
                categoryRepository.findByUserId(user.getId());

        Set<String> existingNames = existingCategories.stream()
                .map(category -> category.getName().toLowerCase(Locale.ROOT))
                .collect(Collectors.toSet());

        for (String name : DEFAULT_CATEGORIES) {
            if (!existingNames.contains(name.toLowerCase(Locale.ROOT))) {
                Category category = new Category();
                category.setName(name);
                category.setUser(user);
                categoryRepository.save(category);
            }
        }

        return categoryRepository.findByUserId(user.getId());
    }

    public Category updateCategory(
            String userEmail,
            UUID categoryId,
            CreateCategoryRequest request
    ) {
        User user = userRepository.findByEmail(userEmail)
                .orElseThrow(() ->
                        new RuntimeException("User not found")
                );

        Category category = categoryRepository
                .findByIdAndUserId(categoryId, user.getId())
                .orElseThrow(() ->
                        new RuntimeException("Category not found")
                );

        category.setName(request.getName());

        return categoryRepository.save(category);
    }

    public void deleteCategory(
            String userEmail,
            UUID categoryId
    ) {
        User user = userRepository.findByEmail(userEmail)
                .orElseThrow(() ->
                        new RuntimeException("User not found")
                );

        Category category = categoryRepository
                .findByIdAndUserId(categoryId, user.getId())
                .orElseThrow(() ->
                        new RuntimeException("Category not found")
                );

        categoryRepository.delete(category);
    }
}
