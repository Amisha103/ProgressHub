package com.progresshub.steppie;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.google.genai.Client;
import com.google.genai.types.GenerateContentConfig;
import com.google.genai.types.GenerateContentResponse;
import com.google.genai.types.Schema;
import com.google.genai.types.Type;
import com.progresshub.roadmap.RoadmapStepData;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;

import java.util.ArrayList;
import java.util.List;
import java.util.Map;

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
                You are Steppie, a friendly and practical learning planner.

                Create an actionable beginner-friendly roadmap for:
                %s

                Divide the roadmap into 3 to 5 weeks.
                Each week should contain exactly 2 meaningful steps.

                Every step must include:
                - weekNumber
                - stepOrder
                - title
                - description
                - estimatedMinutes

                Keep titles concise.
                Keep descriptions to 1 or 2 short sentences.
                Include learning, practice and real-world application.
                Make every step achievable.
                """.formatted(goal);

        Schema stepSchema = Schema.builder()
                .type(Type.Known.OBJECT)
                .properties(Map.of(
                        "weekNumber", Schema.builder()
                                .type(Type.Known.INTEGER)
                                .build(),
                        "stepOrder", Schema.builder()
                                .type(Type.Known.INTEGER)
                                .build(),
                        "title", Schema.builder()
                                .type(Type.Known.STRING)
                                .build(),
                        "description", Schema.builder()
                                .type(Type.Known.STRING)
                                .build(),
                        "estimatedMinutes", Schema.builder()
                                .type(Type.Known.INTEGER)
                                .build()
                ))
                .required(
                        "weekNumber",
                        "stepOrder",
                        "title",
                        "description",
                        "estimatedMinutes"
                )
                .build();

        Schema responseSchema = Schema.builder()
                .type(Type.Known.ARRAY)
                .items(stepSchema)
                .build();

        GenerateContentConfig config = GenerateContentConfig.builder()
                .responseMimeType("application/json")
                .responseSchema(responseSchema)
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