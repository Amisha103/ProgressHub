
package com.progresshub.steppie;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.google.genai.Client;
import com.google.genai.types.GenerateContentConfig;
import com.google.genai.types.GenerateContentResponse;
import com.progresshub.roadmap.RoadmapStepData;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;

import java.util.ArrayList;
import java.util.List;

@Service
public class SteppieAiServiceImpl implements SteppieAiService {

    private final String apiKey;
    private final ObjectMapper objectMapper;

    public SteppieAiServiceImpl(
            @Value("${gemini.api-key:}") String apiKey,
            ObjectMapper objectMapper
    ) {
        this.apiKey = apiKey;
        this.objectMapper = objectMapper;
    }

    @Override
    public List<RoadmapStepData> generateRoadmap(String goal) {

        if (apiKey.isBlank()) {
            throw new IllegalStateException("Gemini API key is missing");
        }

        Client client = Client.builder()
                .apiKey(apiKey)
                .build();

        String prompt = """
                Create a practical learning roadmap for this goal:
                %s

                Requirements:
                - Exactly 3 weeks.
                - Exactly 2 steps per week.
                - Exactly 6 steps total.
                - Include learning and practical exercises.
                - Keep descriptions under 25 words.
                - Keep titles concise.
                - Estimated time must be in minutes.

                Return ONLY a valid JSON array.
                No markdown, no code fences, no extra text.

                Each item must contain:
                weekNumber (integer),
                stepOrder (integer),
                title (string),
                description (string),
                estimatedMinutes (integer).
                """.formatted(goal);

        GenerateContentConfig config = GenerateContentConfig.builder()
                .maxOutputTokens(2048)
                .build();

        long startTime = System.currentTimeMillis();

        GenerateContentResponse response = client.models.generateContent(
                "gemini-3.8-flash",
                prompt,
                config
        );

        long elapsedTime = System.currentTimeMillis() - startTime;

        System.out.println(
                "Steppie AI generation took: "
                        + elapsedTime / 1000.0
                        + " seconds"
        );

        try {
            JsonNode stepsJson = objectMapper.readTree(response.text());

            if (!stepsJson.isArray() || stepsJson.isEmpty()) {
                throw new IllegalStateException(
                        "Gemini returned an empty roadmap"
                );
            }

            List<RoadmapStepData> steps = new ArrayList<>();

            for (JsonNode item : stepsJson) {
                steps.add(new RoadmapStepData(
                        item.get("weekNumber").shortValue(),
                        item.get("stepOrder").asInt(),
                        item.get("title").asText(),
                        item.get("description").asText(),
                        item.get("estimatedMinutes").asInt()
                ));
            }

            return steps;

        } catch (Exception e) {
            throw new IllegalStateException(
                    "Failed to process the AI roadmap response",
                    e
            );
        }
    }
}
