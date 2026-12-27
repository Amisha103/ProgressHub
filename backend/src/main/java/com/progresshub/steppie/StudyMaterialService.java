package com.progresshub.steppie;

import com.google.genai.Client;
import com.google.genai.types.EmbedContentConfig;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Service;

import java.util.ArrayList;
import java.util.List;
import java.util.UUID;

/** RAG: split the material, embed it, store it, retrieve the relevant parts. */
@Service
public class StudyMaterialService {

    private static final int MAX_CHARS = 60_000;
    private static final int CHUNK_SIZE = 1200;
    private static final int OVERLAP = 200;

    private final JdbcTemplate jdbc;
    private final String apiKey;

    public StudyMaterialService(JdbcTemplate jdbc,
                                @Value("${gemini.api-key:}") String apiKey) {
        this.jdbc = jdbc;
        this.apiKey = apiKey;
    }

    public String relevantExcerpts(UUID userId, String query, String material) {
        if (material == null || material.isBlank()) {
            return "(none)";
        }
        if (material.length() > MAX_CHARS) {
            throw new IllegalArgumentException("Study material is too long");
        }

        // 1. Split into overlapping chunks
        List<String> chunks = new ArrayList<>();
        for (int i = 0; i < material.length(); i += CHUNK_SIZE - OVERLAP) {
            chunks.add(material.substring(i, Math.min(i + CHUNK_SIZE, material.length())));
        }

        // 2. Embed and 3. store
        UUID materialId = UUID.randomUUID();
        List<String> vectors = embed(chunks);
        for (int i = 0; i < chunks.size(); i++) {
            jdbc.update("INSERT INTO study_chunks (user_id, material_id, content, embedding) "
                            + "VALUES (?, ?, ?, ?::vector)",
                    userId, materialId, chunks.get(i), vectors.get(i));
        }

        // 4. Retrieve the chunks closest in meaning to the request
        List<String> found = jdbc.queryForList(
                "SELECT content FROM study_chunks WHERE user_id = ? AND material_id = ? "
                        + "ORDER BY embedding <=> ?::vector LIMIT 15",
                String.class, userId, materialId, embed(List.of(query)).get(0));

        return String.join("\n---\n", found);
    }

    private List<String> embed(List<String> texts) {
        try (Client client = Client.builder().apiKey(apiKey).build()) {
            return client.models
                    .embedContent("gemini-embedding-001", texts,
                            EmbedContentConfig.builder().outputDimensionality(768).build())
                    .embeddings().orElseThrow()
                    .stream()
                    .map(e -> e.values().orElseThrow().toString())
                    .toList();
        }
    }
}
